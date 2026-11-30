import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { adminKey } from "@/lib/convexAdmin";
import { isSameOrigin, isValidEmail } from "@/lib/security";
import { api } from "../../../../../convex/_generated/api";

function getConvexClient(): ConvexHttpClient | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return null;
  return new ConvexHttpClient(url);
}

export async function GET(request: Request) {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email")?.trim().toLowerCase() || "";
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please provide a valid subject email address." },
      { status: 400 }
    );
  }

  const convex = getConvexClient();
  if (!convex) {
    return NextResponse.json(
      { error: "Database service unavailable" },
      { status: 500 }
    );
  }

  try {
    const key = adminKey();
    const [submissions, orders] = await Promise.all([
      convex.query(api.submissions.findByEmail, { adminKey: key, email }),
      convex.query(api.orders.findByEmail, { adminKey: key, email }),
    ]);

    return NextResponse.json({
      exportedAt: new Date().toISOString(),
      subjectEmail: email,
      submissions,
      orders,
    });
  } catch (err) {
    console.error("DSAR export failed:", err);
    return NextResponse.json(
      { error: "Failed to export subject data" },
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

  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email")?.trim().toLowerCase() || "";
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please provide a valid subject email address." },
      { status: 400 }
    );
  }

  const convex = getConvexClient();
  if (!convex) {
    return NextResponse.json(
      { error: "Database service unavailable" },
      { status: 500 }
    );
  }

  try {
    const key = adminKey();
    const [subRes, orderRes] = await Promise.all([
      convex.mutation(api.submissions.eraseByEmail, { adminKey: key, email }),
      convex.mutation(api.orders.anonymiseByEmail, { adminKey: key, email }),
    ]);

    return NextResponse.json({
      ok: true,
      erasedSubmissions: subRes.deleted,
      anonymisedOrders: orderRes.anonymised,
    });
  } catch (err) {
    console.error("DSAR erasure failed:", err);
    return NextResponse.json(
      { error: "Failed to erase subject data" },
      { status: 500 }
    );
  }
}
