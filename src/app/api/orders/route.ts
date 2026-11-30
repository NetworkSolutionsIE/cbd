import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { getSiteData } from "@/lib/content";
import {
  createOrderReceiptToken,
  isAdminAuthenticated,
  verifyOrderReceiptToken,
} from "@/lib/adminAuth";
import { adminKey } from "@/lib/convexAdmin";
import { prepareCatalogOrder, buildPayPalCheckoutUrl } from "@/lib/staticApi";
import {
  checkRateLimit,
  getClientIp,
  isSameOrigin,
  isValidEmail,
} from "@/lib/security";

import type { OrderRecord } from "@/lib/types";
export type { OrderRecord };

function getConvexClient(): ConvexHttpClient | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return null;
  return new ConvexHttpClient(url);
}

export async function GET(request: Request) {
  const convex = getConvexClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const token = searchParams.get("token");

  if (!convex) {
    return NextResponse.json({ configured: false, items: [] });
  }

  try {
    const auth = await isAdminAuthenticated();

    if (id) {
      if (auth.authenticated) {
        const order = await convex.query(api.orders.getById, {
          adminKey: adminKey(),
          id: id as Id<"orders">,
        });
        return NextResponse.json({ configured: true, order });
      }

      if (!verifyOrderReceiptToken(id, token)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const order = await convex.query(api.orders.getById, {
        adminKey: adminKey(),
        id: id as Id<"orders">,
      });

      if (!order) {
        return NextResponse.json({ configured: true, order: null });
      }

      // Return strictly non-PII receipt projection for signed public receipt token
      return NextResponse.json({
        configured: true,
        receipt: {
          orderId: String(order._id),
          itemTitle: order.itemTitle,
          itemType: order.itemType,
          quantity: order.quantity,
          totalEur: order.totalEur,
          status: order.status,
          poemChoice: order.poemChoice,
          createdAt: order.createdAt,
        },
      });
    }

    if (!auth.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await convex.query(api.orders.list, { adminKey: adminKey() });
    return NextResponse.json({
      configured: true,
      items,
      paypalBusinessEmail:
        process.env.NEXT_PUBLIC_PAYPAL_BUSINESS_EMAIL ||
        getSiteData().email ||
        "clodaghberesford@yahoo.com",
      paypalSdkConfigured: Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID),
    });
  } catch (err) {
    console.error("Failed to fetch orders:", err);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`orders-create:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json();
    const {
      itemId,
      unitPriceEur,
      quantity = 1,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      poemChoice,
      dedicationNotes,
      paymentMethod = "paypal_standard",
      paypalOrderId,
      honeypot,
      termsAcceptedAt,
      privacyNoticeVersion,
    } = body as {
      itemId: string;
      unitPriceEur?: number;
      quantity?: number;
      customerName: string;
      customerEmail: string;
      customerPhone?: string;
      shippingAddress?: string;
      poemChoice?: string;
      dedicationNotes?: string;
      paymentMethod?: "paypal_sdk" | "paypal_standard";
      paypalOrderId?: string;
      honeypot?: string;
      termsAcceptedAt?: string;
      privacyNoticeVersion?: string;
    };

    if (honeypot && honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (!itemId || !customerName?.trim() || !customerEmail?.trim()) {
      return NextResponse.json(
        { error: "Please complete all required order fields." },
        { status: 400 }
      );
    }

    if (!isValidEmail(customerEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Authoritative server-side catalogue pricing
    const prepared = prepareCatalogOrder(itemId, Number(quantity) || 1, unitPriceEur);

    const convex = getConvexClient();
    if (!convex) {
      return NextResponse.json(
        { error: "Order service not configured" },
        { status: 500 }
      );
    }

    const created = await convex.mutation(api.orders.create, {
      itemId: prepared.itemId,
      itemTitle: prepared.itemTitle,
      itemType: prepared.itemType,
      unitPriceEur: prepared.unitPriceEur,
      quantity: prepared.quantity,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone?.trim() || undefined,
      shippingAddress: shippingAddress?.trim() || undefined,
      poemChoice: poemChoice?.trim() || undefined,
      dedicationNotes: dedicationNotes?.trim() || undefined,
      paypalOrderId: paypalOrderId || undefined,
      paymentMethod,
      termsAcceptedAt,
      privacyNoticeVersion,
    });

    const orderId = String(created.orderId);
    const receiptToken = createOrderReceiptToken(orderId);
    const origin = new URL(request.url).origin;

    const paypalCheckoutUrl = buildPayPalCheckoutUrl({
      orderId,
      itemId: prepared.itemId,
      itemTitle: prepared.itemTitle,
      itemType: prepared.itemType,
      unitPriceEur: prepared.unitPriceEur,
      quantity: prepared.quantity,
      paypalReceiverEmail: created.paypalReceiverEmail,
      poemChoice: poemChoice?.trim() || undefined,
      origin,
      receiptToken,
    });

    return NextResponse.json({
      ok: true,
      orderId,
      receiptToken,
      totalEur: created.totalEur,
      paypalReceiverEmail: created.paypalReceiverEmail,
      paypalCheckoutUrl,
    });
  } catch (err) {
    console.error("Failed to create order:", err);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status, paypalOrderId } = body as {
      id: string;
      status: "pending_payment" | "paid" | "fulfilled" | "cancelled";
      paypalOrderId?: string;
    };

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing order id or status" },
        { status: 400 }
      );
    }

    const convex = getConvexClient();
    if (!convex) {
      return NextResponse.json(
        { error: "Order service not configured" },
        { status: 500 }
      );
    }

    await convex.mutation(api.orders.updateStatus, {
      adminKey: adminKey(),
      id: id as Id<"orders">,
      status,
      paypalOrderId,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to update order status:", err);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    const convex = getConvexClient();
    if (!convex) {
      return NextResponse.json(
        { error: "Order service not configured" },
        { status: 500 }
      );
    }

    await convex.mutation(api.orders.remove, {
      adminKey: adminKey(),
      id: id as Id<"orders">,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to delete order:", err);
    return NextResponse.json(
      { error: "Failed to delete order" },
      { status: 500 }
    );
  }
}
