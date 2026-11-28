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
  },
  returns: v.object({
    orderId: v.id("orders"),
    totalEur: v.number(),
    paypalReceiverEmail: v.string(),
  }),
  handler: async (ctx, args) => {
    const customerName = args.customerName.trim().slice(0, 200);
    const customerEmail = args.customerEmail.trim().slice(0, 320);
    const itemId = args.itemId.trim().slice(0, 120);
    const itemTitle = args.itemTitle.trim().slice(0, 250);

    if (!customerName || !customerEmail || !itemId || !itemTitle) {
      throw new Error("Please complete all required order fields.");
    }

    const qty = Math.min(10, Math.max(1, Math.floor(args.quantity)));
    const unit = Math.min(2000, Math.max(1, args.unitPriceEur));
    const totalEur = Math.round(unit * qty * 100) / 100;
    const paypalReceiverEmail = "clodaghberesford@yahoo.com";

    const customerPhone = args.customerPhone?.trim().slice(0, 60) || undefined;
    const shippingAddress =
      args.shippingAddress?.trim().slice(0, 1000) || undefined;
    const poemChoice = args.poemChoice?.trim().slice(0, 250) || undefined;
    const dedicationNotes =
      args.dedicationNotes?.trim().slice(0, 1500) || undefined;

    const orderId = await ctx.db.insert("orders", {
      itemId,
      itemTitle,
      itemType: args.itemType,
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
    });

    const summaryLines = [
      `Order Reference: ${orderId}`,
      `Item: ${itemTitle} (${args.itemType === "course" ? "Course / Workshop" : "Buy & Gifts"})`,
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
          args.itemType === "course"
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
    return { ok: true };
  },
});
