import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import schema from "./schema";
import { assertAdminKey } from "./adminGuard";

const orderStatusValidator = v.union(
  v.literal("pending_payment"),
  v.literal("paid"),
  v.literal("fulfilled"),
  v.literal("cancelled")
);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function parsePriceEur(priceStr: string): number | null {
  if (!priceStr) return null;
  const match = priceStr.match(/€\s*(\d+(?:\.\d{1,2})?)/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

export const create = mutation({
  args: {
    itemId: v.string(),
    itemTitle: v.string(),
    itemType: v.union(v.literal("course"), v.literal("gift")),
    unitPriceEur: v.number(),
    quantity: v.number(),
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.optional(v.string()),
    shippingAddress: v.optional(v.string()),
    poemChoice: v.optional(v.string()),
    dedicationNotes: v.optional(v.string()),
    paypalOrderId: v.optional(v.string()),
    paymentMethod: v.union(
      v.literal("paypal_sdk"),
      v.literal("paypal_standard")
    ),
    honeypot: v.optional(v.string()),
    termsAcceptedAt: v.optional(v.string()),
    privacyNoticeVersion: v.optional(v.string()),
  },
  returns: v.object({
    orderId: v.id("orders"),
    totalEur: v.number(),
    paypalReceiverEmail: v.string(),
  }),
  handler: async (ctx, args) => {
    if (args.honeypot && args.honeypot.trim().length > 0) {
      throw new Error("Invalid submission.");
    }

    const customerName = args.customerName.trim().slice(0, 200);
    const customerEmail = args.customerEmail.trim().toLowerCase().slice(0, 320);
    const rawItemId = args.itemId.trim().slice(0, 120);
    const rawItemTitle = args.itemTitle.trim().slice(0, 250);

    if (!customerName || !customerEmail || !rawItemId || !rawItemTitle) {
      throw new Error("Please complete all required order fields.");
    }

    if (!EMAIL_REGEX.test(customerEmail)) {
      throw new Error("Please enter a valid email address.");
    }

    // Convex-side rate limiting (max 5 orders per 10 minutes per email)
    const rateKey = `order:${customerEmail}`;
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const rateRow = await ctx.db
      .query("rateLimits")
      .withIndex("by_key", (q) => q.eq("key", rateKey))
      .first();

    if (rateRow) {
      if (now - rateRow.windowStart < windowMs) {
        if (rateRow.count >= 5) {
          throw new Error(
            "Too many order attempts. Please wait a few minutes before trying again."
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

    const qty = Math.min(10, Math.max(1, Math.floor(args.quantity)));

    // Authoritative server-side catalogue price lookup when seeded
    let itemTitle = rawItemTitle;
    let itemType = args.itemType;
    let unit = Math.min(2000, Math.max(1, args.unitPriceEur));

    const offerings = await ctx.db.query("offerings").take(50);
    const gifts = await ctx.db.query("gifts").take(50);
    const catalogSeeded = offerings.length > 0 || gifts.length > 0;

    if (catalogSeeded) {
      let matched = false;

      for (const cat of offerings) {
        const found = cat.items.find((i) => i.id === rawItemId);
        if (found) {
          const parsed = parsePriceEur(found.advert.price);
          if (!found.payOnline || parsed === null) {
            throw new Error(
              "This offering is not currently available for online payment."
            );
          }
          itemTitle = found.title;
          itemType = "course";
          unit = parsed;
          matched = true;
          break;
        }
      }

      if (!matched) {
        for (const cat of gifts) {
          const found = cat.items.find((i) => i.id === rawItemId);
          if (found) {
            const parsed = parsePriceEur(found.price);
            if (!found.inStock || parsed === null) {
              throw new Error(
                "This item is not currently in stock for online purchase."
              );
            }
            const allowCustom =
              found.id === "gift-token-custom-amount" ||
              found.price.toLowerCase().includes("from");
            itemTitle = found.title;
            itemType = "gift";
            unit = allowCustom
              ? Math.min(2000, Math.max(parsed, Number(args.unitPriceEur) || parsed))
              : parsed;
            matched = true;
            break;
          }
        }
      }

      if (!matched) {
        throw new Error("This item is not currently available for online purchase.");
      }
    }

    const totalEur = Math.round(unit * qty * 100) / 100;
    const paypalReceiverEmail =
      process.env.PAYPAL_BUSINESS_EMAIL || "clodaghberesford@yahoo.com";

    const customerPhone = args.customerPhone?.trim().slice(0, 60) || undefined;
    const shippingAddress =
      args.shippingAddress?.trim().slice(0, 1000) || undefined;
    const poemChoice = args.poemChoice?.trim().slice(0, 250) || undefined;
    const dedicationNotes =
      args.dedicationNotes?.trim().slice(0, 1500) || undefined;

    const orderId = await ctx.db.insert("orders", {
      itemId: rawItemId,
      itemTitle,
      itemType,
      unitPriceEur: unit,
      quantity: qty,
      totalEur,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      poemChoice,
      dedicationNotes,
      paypalOrderId: args.paypalOrderId,
      paypalReceiverEmail,
      paymentMethod: args.paymentMethod,
      status: "pending_payment",
      createdAt: new Date().toISOString(),
      termsAcceptedAt: args.termsAcceptedAt,
      privacyNoticeVersion: args.privacyNoticeVersion,
    });

    const summaryLines = [
      `Order Reference: ${orderId}`,
      `Item: ${itemTitle} (${itemType === "course" ? "Course / Workshop" : "Buy & Gifts"})`,
      `Quantity: ${qty} × €${unit.toFixed(2)} = €${totalEur.toFixed(2)} EUR`,
      `Payment Status: Proceeding to PayPal Checkout — confirm receipt in PayPal`,
      poemChoice ? `Selected Poem: ${poemChoice}` : null,
      dedicationNotes ? `Notes: ${dedicationNotes}` : null,
      shippingAddress ? `Shipping Address:\n${shippingAddress}` : null,
    ]
      .filter(Boolean)
      .join("\n\n");

    await ctx.scheduler.runAfter(
      0,
      internal.submissions.sendEmailNotification,
      {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        category:
          itemType === "course"
            ? "Course Booking (PayPal)"
            : "Gift / Print Order (PayPal)",
        subject: `PayPal Order (€${totalEur.toFixed(2)}): ${itemTitle}`,
        offering: `${itemTitle} (€${totalEur.toFixed(2)})`,
        message: summaryLines,
      }
    );

    return { orderId, totalEur, paypalReceiverEmail };
  },
});

export const list = query({
  args: { adminKey: v.string() },
  returns: v.array(schema.doc("orders")),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    return await ctx.db
      .query("orders")
      .withIndex("by_createdAt")
      .order("desc")
      .take(200);
  },
});

export const getById = query({
  args: {
    adminKey: v.string(),
    id: v.id("orders"),
  },
  returns: v.union(schema.doc("orders"), v.null()),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    return await ctx.db.get(args.id);
  },
});

export const findByEmail = query({
  args: {
    adminKey: v.string(),
    email: v.string(),
  },
  returns: v.array(schema.doc("orders")),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    const normalized = args.email.trim().toLowerCase();
    if (!normalized) return [];
    return await ctx.db
      .query("orders")
      .withIndex("by_customerEmail", (q) => q.eq("customerEmail", normalized))
      .take(100);
  },
});

export const anonymiseByEmail = mutation({
  args: {
    adminKey: v.string(),
    email: v.string(),
  },
  returns: v.object({ anonymised: v.number() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    const normalized = args.email.trim().toLowerCase();
    if (!normalized) return { anonymised: 0 };
    const matches = await ctx.db
      .query("orders")
      .withIndex("by_customerEmail", (q) => q.eq("customerEmail", normalized))
      .take(100);

    for (const order of matches) {
      await ctx.db.patch(order._id, {
        customerName: "[Redacted]",
        customerEmail: "[Redacted]",
        customerPhone: undefined,
        shippingAddress: undefined,
        dedicationNotes: undefined,
      });
    }

    await ctx.db.insert("auditLogs", {
      action: "dsar_anonymise_orders",
      resourceType: "orders",
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { anonymised: matches.length };
  },
});

export const updateStatus = mutation({
  args: {
    adminKey: v.string(),
    id: v.id("orders"),
    status: orderStatusValidator,
    paypalOrderId: v.optional(v.string()),
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    const patch: {
      status: "pending_payment" | "paid" | "fulfilled" | "cancelled";
      paypalOrderId?: string;
    } = { status: args.status };
    if (args.paypalOrderId) {
      patch.paypalOrderId = args.paypalOrderId;
    }
    await ctx.db.patch(args.id, patch);

    await ctx.db.insert("auditLogs", {
      action: `order_status_${args.status}`,
      resourceType: "orders",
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
    id: v.id("orders"),
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    assertAdminKey(args.adminKey);
    await ctx.db.delete(args.id);

    await ctx.db.insert("auditLogs", {
      action: "order_delete",
      resourceType: "orders",
      resourceId: String(args.id),
      actor: "admin",
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  },
});
