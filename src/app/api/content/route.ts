import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { ConvexHttpClient } from "convex/browser";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { adminKey } from "@/lib/convexAdmin";
import { isSameOrigin } from "@/lib/security";
import { api } from "../../../../convex/_generated/api";

const ALLOWED_FILES = ["poems", "offerings", "gifts", "site"] as const;
type AllowedFile = (typeof ALLOWED_FILES)[number];

function getConvexClient(): ConvexHttpClient | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return null;
  return new ConvexHttpClient(url);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") as AllowedFile | null;

  if (!type || !ALLOWED_FILES.includes(type)) {
    return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
  }

  try {
    const convex = getConvexClient();
    if (convex) {
      if (type === "poems") {
        const items = await convex.query(api.content.getPoems, {});
        if (Array.isArray(items) && items.length > 0) {
          return NextResponse.json(items);
        }
      } else if (type === "offerings") {
        const items = await convex.query(api.content.getOfferings, {});
        if (Array.isArray(items) && items.length > 0) {
          return NextResponse.json(items);
        }
      } else if (type === "gifts") {
        const items = await convex.query(api.content.getGifts, {});
        if (Array.isArray(items) && items.length > 0) {
          return NextResponse.json(items);
        }
      } else if (type === "site") {
        const data = await convex.query(api.content.getSiteData, {});
        if (data && typeof data === "object") {
          return NextResponse.json(data);
        }
      }
    }
  } catch (convexErr) {
    console.warn("Could not read from Convex, falling back to local file:", convexErr);
  }

  try {
    const filePath = path.join(process.cwd(), "src", "data", `${type}.json`);
    const raw = await fs.readFile(filePath, "utf-8");
    return NextResponse.json(JSON.parse(raw));
  } catch (err) {
    console.error("Failed to read data file:", err);
    return NextResponse.json(
      { error: "Failed to read data file" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const auth = await isAdminAuthenticated();
  if (!auth.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, data } = body as { type: AllowedFile; data: unknown };

    if (!type || !ALLOWED_FILES.includes(type) || !data) {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
      );
    }

    let convexSaved = false;

    const convex = getConvexClient();
    const key = adminKey();
    if (convex && key) {
      try {
        if (type === "poems") {
          await convex.mutation(api.content.savePoems, {
            adminKey: key,
            items: data as Parameters<typeof convex.mutation<typeof api.content.savePoems>>[1]["items"],
          });
        } else if (type === "offerings") {
          await convex.mutation(api.content.saveOfferings, {
            adminKey: key,
            items: data as Parameters<typeof convex.mutation<typeof api.content.saveOfferings>>[1]["items"],
          });
        } else if (type === "gifts") {
          await convex.mutation(api.content.saveGifts, {
            adminKey: key,
            items: data as Parameters<typeof convex.mutation<typeof api.content.saveGifts>>[1]["items"],
          });
        } else if (type === "site") {
          await convex.mutation(api.content.saveSiteData, {
            adminKey: key,
            data: data as Parameters<typeof convex.mutation<typeof api.content.saveSiteData>>[1]["data"],
          });
        }
        convexSaved = true;
      } catch (err) {
        console.error("Failed to save content to Convex:", err);
      }
    }

    let diskSaved = false;
    try {
      const filePath = path.join(process.cwd(), "src", "data", `${type}.json`);
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
      diskSaved = true;
    } catch {
      // Ignored on serverless/read-only filesystem
    }

    if (!convexSaved && !diskSaved) {
      return NextResponse.json(
        { error: "Could not save content to Convex or local disk." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      convexSaved,
      diskSaved,
      message: `Saved ${type} successfully to ${convexSaved ? "Convex backend" : ""}${
        convexSaved && diskSaved ? " and " : ""
      }${diskSaved ? "local disk" : ""}.`,
    });
  } catch (err) {
    console.error("Error processing content update:", err);
    return NextResponse.json(
      { error: "Error processing content update" },
      { status: 500 }
    );
  }
}
