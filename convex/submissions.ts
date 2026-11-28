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

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    offering: v.optional(v.string()),
    message: v.string(),
  },
  returns: v.id("submissions"),
  handler: async (ctx, args) => {
    const name = args.name.trim().slice(0, 200);
    const email = args.email.trim().slice(0, 320);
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

    const recipientEmail = "clodaghberesford@yahoo.com";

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
      createdAt: new Date().toISOString(),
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
      "Clodagh Beresford Dunne Website <onboarding@resend.dev>";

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
