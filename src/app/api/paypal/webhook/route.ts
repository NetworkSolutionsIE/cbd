import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { adminKey } from "@/lib/convexAdmin";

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
    throw new Error("PayPal OAuth failed");
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function POST(request: Request) {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    return NextResponse.json(
      { error: "PayPal webhook verification not configured" },
      { status: 503 }
    );
  }

  try {
    const rawBody = await request.text();
    const event = JSON.parse(rawBody) as {
      event_type?: string;
      resource?: {
        id?: string;
        status?: string;
        custom_id?: string;
        amount?: { currency_code?: string; value?: string };
      };
    };

    const transmissionId = request.headers.get("paypal-transmission-id");
    const transmissionTime = request.headers.get("paypal-transmission-time");
    const certUrl = request.headers.get("paypal-cert-url");
    const authAlgo = request.headers.get("paypal-auth-algo");
    const transmissionSig = request.headers.get("paypal-transmission-sig");

    if (
      !transmissionId ||
      !transmissionTime ||
      !certUrl ||
      !authAlgo ||
      !transmissionSig
    ) {
      return NextResponse.json(
        { error: "Missing PayPal signature headers" },
        { status: 400 }
      );
    }

    const accessToken = await getPayPalAccessToken();
    const verifyRes = await fetch(
      `${PAYPAL_BASE_URL}/v1/notifications/verify-webhook-signature`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transmission_id: transmissionId,
          transmission_time: transmissionTime,
          cert_url: certUrl,
          auth_algo: authAlgo,
          transmission_sig: transmissionSig,
          webhook_id: webhookId,
          webhook_event: event,
        }),
      }
    );

    if (!verifyRes.ok) {
      return NextResponse.json(
        { error: "Webhook verification failed" },
        { status: 400 }
      );
    }

    const verifyData = (await verifyRes.json()) as {
      verification_status?: string;
    };
    if (verifyData.verification_status !== "SUCCESS") {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    if (
      event.event_type === "PAYMENT.CAPTURE.COMPLETED" &&
      event.resource?.status === "COMPLETED" &&
      event.resource?.custom_id &&
      process.env.NEXT_PUBLIC_CONVEX_URL
    ) {
      const convexOrderId = event.resource.custom_id;
      const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);
      const order = await convex.query(api.orders.getById, {
        adminKey: adminKey(),
        id: convexOrderId as Id<"orders">,
      });

      const paidAmount = Number(event.resource.amount?.value);
      const currencyOk = event.resource.amount?.currency_code === "EUR";
      const amountOk =
        order &&
        Number.isFinite(paidAmount) &&
        Math.abs(paidAmount - order.totalEur) < 0.01;

      if (order && currencyOk && amountOk && order.status === "pending_payment") {
        await convex.mutation(api.orders.updateStatus, {
          adminKey: adminKey(),
          id: convexOrderId as Id<"orders">,
          status: "paid",
          paypalOrderId: event.resource.id,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PayPal webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}
