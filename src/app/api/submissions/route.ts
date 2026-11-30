import { NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { getSiteData } from "@/lib/content";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { adminKey } from "@/lib/convexAdmin";
import {
  checkRateLimit,
  getClientIp,
  isSameOrigin,
  isValidEmail,
} from "@/lib/security";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

import type { SubmissionRecord } from "@/lib/types";
export type { SubmissionRecord };

function getConvexClient(): ConvexHttpClient {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }
  return new ConvexHttpClient(url);
}

export async function GET() {
  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const convex = getConvexClient();
    const items = (await convex.query(api.submissions.list, {
      adminKey: adminKey(),
    })) as SubmissionRecord[];

    return NextResponse.json({
      backend: "convex",
      configured: true,
      items,
    });
  } catch (err) {
    console.error("Failed to load submissions from Convex:", err);
    return NextResponse.json(
      { error: "Failed to load submissions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`submissions:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries sent. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      category = "General Enquiry",
      subject,
      offering,
      message,
      honeypot,
      privacyNoticeVersion,
      consentTimestamp,
    } = body as {
      name: string;
      email: string;
      phone?: string;
      category?: string;
      subject: string;
      offering?: string;
      message: string;
      honeypot?: string;
      privacyNoticeVersion?: string;
      consentTimestamp?: string;
    };

    if (honeypot && honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return NextResponse.json(
        {
          error:
            "Please complete all required fields (name, email, subject, message).",
        },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const convex = getConvexClient();
    const id = await convex.mutation(api.submissions.create, {
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || undefined,
      category,
      subject: subject.trim(),
      offering: offering?.trim() || undefined,
      message: message.trim(),
      privacyNoticeVersion,
      consentTimestamp,
    });

    const site = getSiteData();
    return NextResponse.json({
      ok: true,
      id: String(id),
      backend: "convex",
      recipientEmail: site.email || "clodaghberesford@yahoo.com",
    });
  } catch (err) {
    console.error("Failed to submit enquiry:", err);
    return NextResponse.json(
      { error: "Failed to submit enquiry" },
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
    const { id, status } = body as {
      id: string;
      status: "new" | "read" | "replied" | "archived";
    };

    const convex = getConvexClient();
    await convex.mutation(api.submissions.updateStatus, {
      adminKey: adminKey(),
      id: id as Id<"submissions">,
      status,
    });

    return NextResponse.json({ ok: true, backend: "convex" });
  } catch (err) {
    console.error("Failed to update submission status:", err);
    return NextResponse.json(
      { error: "Failed to update submission status" },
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
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const convex = getConvexClient();
    await convex.mutation(api.submissions.remove, {
      adminKey: adminKey(),
      id: id as Id<"submissions">,
    });

    return NextResponse.json({ ok: true, backend: "convex" });
  } catch (err) {
    console.error("Failed to delete submission:", err);
    return NextResponse.json(
      { error: "Failed to delete submission" },
      { status: 500 }
    );
  }
}
