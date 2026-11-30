import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { adminKey } from "@/lib/convexAdmin";
import { createOrderReceiptToken } from "@/lib/adminAuth";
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
  const limit = checkRateLimit(`pp-capture:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const { paypalOrderId, convexOrderId } = (await request.json()) as {
      paypalOrderId?: string;
      convexOrderId?: string;
    };

    if (!paypalOrderId || !convexOrderId || !process.env.NEXT_PUBLIC_CONVEX_URL) {
      return NextResponse.json(
        { error: "Missing payment or order reference" },
        { status: 400 }
      );
    }

    const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);
    const order = await convex.query(api.orders.getById, {
      adminKey: adminKey(),
      id: convexOrderId as Id<"orders">,
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const accessToken = await getPayPalAccessToken();

    const captureRes = await fetch(
      `${PAYPAL_BASE_URL}/v2/checkout/orders/${encodeURIComponent(
        paypalOrderId
      )}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = (await captureRes.json()) as {
      status?: string;
      purchase_units?: Array<{
        custom_id?: string;
        payments?: {
          captures?: Array<{
            status?: string;
            amount?: { currency_code?: string; value?: string };
          }>;
        };
      }>;
    };

    if (!captureRes.ok) {
      console.error("PayPal capture failed:", data);
      return NextResponse.json(
        { error: "Failed to capture PayPal payment" },
        { status: captureRes.status }
      );
    }

    const unit = data.purchase_units?.[0];
    const capture = unit?.payments?.captures?.[0];
    const capturedAmount = Number(capture?.amount?.value);
    const amountMatches =
      Number.isFinite(capturedAmount) &&
      Math.abs(capturedAmount - order.totalEur) < 0.01;
    const currencyMatches = capture?.amount?.currency_code === "EUR";
    const customIdMatches =
      !unit?.custom_id || unit.custom_id === String(order._id);

    if (
      data.status !== "COMPLETED" ||
      capture?.status !== "COMPLETED" ||
      !currencyMatches ||
      !amountMatches ||
      !customIdMatches
    ) {
      console.error("PayPal capture verification mismatch:", {
        status: data.status,
        captureStatus: capture?.status,
        currency: capture?.amount?.currency_code,
        capturedAmount,
        expectedAmount: order.totalEur,
        customId: unit?.custom_id,
      });
      return NextResponse.json(
        { error: "Payment verification mismatch" },
        { status: 400 }
      );
    }

    await convex.mutation(api.orders.updateStatus, {
      adminKey: adminKey(),
      id: convexOrderId as Id<"orders">,
      status: "paid",
      paypalOrderId,
    });

    const receiptToken = createOrderReceiptToken(convexOrderId);

    return NextResponse.json({ ok: true, receiptToken });
  } catch (err) {
    console.error("PayPal capture error:", err);
    return NextResponse.json(
      { error: "PayPal capture error" },
      { status: 500 }
    );
  }
}
