import {
  mutation,
  query,
  internalMutation,
  internalAction,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import schema from "./schema";
import { assertAdminKey } from "./adminGuard";

const submissionStatusValidator = v.union(
  v.literal("new"),
  v.literal("read"),
  v.literal("replied"),
  v.literal("archived")
);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    offering: v.optional(v.string()),
    message: v.string(),
    honeypot: v.optional(v.string()),
    privacyNoticeVersion: v.optional(v.string()),
    consentTimestamp: v.optional(v.string()),
  },
  returns: v.id("submissions"),
  handler: async (ctx, args) => {
    if (args.honeypot && args.honeypot.trim().length > 0) {
      throw new Error("Invalid submission.");
    }

    const name = args.name.trim().slice(0, 200);
    const email = args.email.trim().toLowerCase().slice(0, 320);
    const phone = args.phone?.trim().slice(0, 60) || undefined;
    const category = args.category.trim().slice(0, 120) || "General Enquiry";
    const subject = args.subject.trim().slice(0, 250);
    const offering = args.offering?.trim().slice(0, 250) || undefined;
    const message = args.message.trim().slice(0, 10000);

    if (!name || !email || !subject || !message) {
      throw new Error(
        "Please complete all required fields (name, email, subject, message)."
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new Error("Please enter a valid email address.");
    }

    // Convex-side rate limiting (max 5 submissions per 15 minutes per email)
    const rateKey = `sub:${email}`;
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    const rateRow = await ctx.db
      .query("rateLimits")
      .withIndex("by_key", (q) => q.eq("key", rateKey))
      .first();

    if (rateRow) {
      if (now - rateRow.windowStart < windowMs) {
        if (rateRow.count >= 5) {
          throw new Error(
            "Too many enquiry submissions. Please wait a few minutes before sending another message."
          );
        }
        await ctx.db.patch(rateRow._id, { count: rateRow.count + 1 });
      } else {
        await ctx.db.patch(rateRow._id, { windowStart: now, count: 1 });
      }
    } else {
      await ctx.db.insert("rateLimits", {
        key: rateKey,
        windowStart: now,
        count: 1,
      });
    }

    const createdDate = new Date();
    const retentionDate = new Date(createdDate);
    retentionDate.setMonth(retentionDate.getMonth() + 24);

    const recipientEmail =
      process.env.NOTIFICATION_EMAIL || "clodaghberesford@yahoo.com";

    const id = await ctx.db.insert("submissions", {
      name,
      email,
      phone,
      category,
      subject,
      offering,
      message,
      recipientEmail,
      status: "new",
      emailSent: false,
      createdAt: createdDate.toISOString(),
      privacyNoticeVersion: args.privacyNoticeVersion,
      consentTimestamp: args.consentTimestamp,
      retentionExpiresAt: retentionDate.toISOString(),
    });

    await ctx.scheduler.runAfter(
      0,
      internal.submissions.sendEmailNotification,
      {
        submissionId: id,
        name,
        email,
        phone,
        category,
        subject,
        offering,
        message,
      }
    );

    return id;
  },
});

export const markEmailSent = internalMutation({
  args: { id: v.id("submissions") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { emailSent: true });
    return null;
  },
});

export const list = query({
  args: { adminKey: v.string() },
  returns: v.array(schema.doc("submissions")),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    return await ctx.db
      .query("submissions")
      .withIndex("by_createdAt")
      .order("desc")
      .take(200);
  },
});

export const findByEmail = query({
  args: {
    adminKey: v.string(),
    email: v.string(),
  },
  returns: v.array(schema.doc("submissions")),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    const normalized = args.email.trim().toLowerCase();
    if (!normalized) return [];
    return await ctx.db
      .query("submissions")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .take(100);
  },
});

export const eraseByEmail = mutation({
  args: {
    adminKey: v.string(),
    email: v.string(),
  },
  returns: v.object({ deleted: v.number() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    const normalized = args.email.trim().toLowerCase();
    if (!normalized) return { deleted: 0 };
    const matches = await ctx.db
      .query("submissions")
      .withIndex("by_email", (q) => q.eq("email", normalized))
      .take(100);

    for (const sub of matches) {
      await ctx.db.delete(sub._id);
    }

    await ctx.db.insert("auditLogs", {
      action: "dsar_erase_submissions",
      resourceType: "submissions",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { deleted: matches.length };
  },
});

export const purgeExpired = internalMutation({
  args: {},
  returns: v.object({ purged: v.number() }),
  handler: async (ctx) => {
    const nowIso = new Date().toISOString();
    const expired = await ctx.db
      .query("submissions")
      .withIndex("by_retentionExpiresAt", (q) =>
        q.lt("retentionExpiresAt", nowIso)
      )
      .take(100);

    let purged = 0;
    for (const doc of expired) {
      if (doc.status === "archived" && doc.retentionExpiresAt) {
        await ctx.db.delete(doc._id);
        purged++;
      }
    }
    return { purged };
  },
});

export const updateStatus = mutation({
  args: {
    adminKey: v.string(),
    id: v.id("submissions"),
    status: submissionStatusValidator,
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    await ctx.db.patch(args.id, { status: args.status });

    await ctx.db.insert("auditLogs", {
      action: `submission_status_${args.status}`,
      resourceType: "submissions",
      resourceId: String(args.id),
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  },
});

export const remove = mutation({
  args: {
    adminKey: v.string(),
    id: v.id("submissions"),
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    await ctx.db.delete(args.id);

    await ctx.db.insert("auditLogs", {
      action: "submission_delete",
      resourceType: "submissions",
      resourceId: String(args.id),
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  },
});

export const sendEmailNotification = internalAction({
  args: {
    submissionId: v.optional(v.id("submissions")),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    offering: v.optional(v.string()),
    message: v.string(),
  },
  returns: v.object({
    sent: v.boolean(),
    status: v.optional(v.number()),
    reason: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return { sent: false, reason: "RESEND_API_KEY not configured" };
    }

    const fromAddress =
      process.env.RESEND_FROM_EMAIL ||
      "Clodagh Beresford Dunne <hello@clodaghberesford.ie>";

    const esc = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const a = {
      name: esc(args.name),
      email: esc(args.email),
      phone: args.phone ? esc(args.phone) : "",
      category: esc(args.category),
      subject: esc(args.subject),
      offering: args.offering ? esc(args.offering) : "",
      message: esc(args.message),
    };

    const recipientEmail =
      process.env.NOTIFICATION_EMAIL || "clodaghberesford@yahoo.com";

    const htmlBody = `
      <div style="font-family: Georgia, serif; max-width: 620px; margin: 0 auto; padding: 24px; border: 1px solid #d6d3d1; background: #fafaf9; color: #1c1917;">
        <p style="font-family: sans-serif; font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #9a7b38; margin: 0 0 6px 0; font-weight: bold;">
          New Website Booking / Enquiry — ${a.category}
        </p>
        <h2 style="margin: 0 0 16px 0; font-size: 22px; font-weight: normal;">
          ${a.subject}
        </h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; background: #ffffff; border: 1px solid #e7e5e4;">
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-weight: bold; width: 130px;">From:</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4;">${a.name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-weight: bold;">Reply Email:</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4;"><a href="mailto:${a.email}">${a.email}</a></td>
          </tr>
          ${
            a.phone
              ? `<tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-weight: bold;">Phone / WhatsApp:</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4;">${a.phone}</td>
          </tr>`
              : ""
          }
          ${
            a.offering
              ? `<tr>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4; font-weight: bold;">Selected Item:</td>
            <td style="padding: 10px 14px; border-bottom: 1px solid #e7e5e4;">${a.offering}</td>
          </tr>`
              : ""
          }
        </table>
        <div style="background: #ffffff; padding: 16px; border-left: 4px solid #9a7b38; white-space: pre-wrap; line-height: 1.6; font-size: 15px;">${a.message}</div>
      </div>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipientEmail],
        reply_to: args.email,
        subject: `[Website ${args.category}] ${args.subject} — from ${args.name}`,
        html: htmlBody,
      }),
    });

    const details = await response.text();
    if (!response.ok) {
      console.error("Resend API error:", response.status, details);
    } else if (args.submissionId) {
      await ctx.runMutation(internal.submissions.markEmailSent, {
        id: args.submissionId,
      });
    }

    return { sent: response.ok, status: response.status };
  },
});
