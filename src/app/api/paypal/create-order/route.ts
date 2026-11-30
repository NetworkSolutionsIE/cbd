import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { adminKey } from "@/lib/convexAdmin";
import { checkRateLimit, getClientIp } from "@/lib/security";

const PAYPAL_BASE_URL =
  process.env.PAYPAL_MODE === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal API credentials not configured");
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal OAuth failed: ${errText}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`pp-create:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const { convexOrderId } = (await request.json()) as {
      convexOrderId?: string;
    };

    if (!convexOrderId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
      return NextResponse.json(
        { error: "Missing order reference" },
        { status: 400 }
      );
    }

    const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);
    const order = await convex.query(api.orders.getById, {
      adminKey: adminKey(),
      id: convexOrderId as Id<"orders">,
    });

    if (!order || order.status !== "pending_payment") {
      return NextResponse.json(
        { error: "Order is invalid or already processed" },
        { status: 400 }
      );
    }

    const accessToken = await getPayPalAccessToken();

    const orderRes = await fetch(`${PAYPAL_BASE_URL}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            custom_id: String(order._id),
            description: order.itemTitle.slice(0, 125),
            amount: {
              currency_code: "EUR",
              value: order.totalEur.toFixed(2),
            },
          },
        ],
      }),
    });

    const data = await orderRes.json();
    if (!orderRes.ok) {
      console.error("PayPal create-order error:", data);
      return NextResponse.json(
        { error: "Failed to create PayPal order" },
        { status: orderRes.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("PayPal order creation error:", err);
    return NextResponse.json(
      { error: "PayPal order creation error" },
      { status: 500 }
    );
  }
}
