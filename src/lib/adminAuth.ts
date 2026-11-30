import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "cbd_admin_session";

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  return secret ? secret : null;
}

function getReceiptSecret(): string | null {
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_API_KEY?.trim();
  return secret ? secret : null;
}

export function getExpectedCredentials(): {
  expectedEmail: string;
  expectedPassword: string;
} | null {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return null;
  }

  return { expectedEmail, expectedPassword };
}

export function verifyAdminCredentials(
  emailOrUsername: string,
  password: string
): { valid: boolean; email: string } {
  const creds = getExpectedCredentials();
  if (!creds) {
    return { valid: false, email: "" };
  }

  const normalizedUser = emailOrUsername.trim().toLowerCase();
  const userMatches = safeEqual(normalizedUser, creds.expectedEmail);
  const passMatches = safeEqual(password, creds.expectedPassword);

  return {
    valid: userMatches && passMatches,
    email: userMatches && passMatches ? creds.expectedEmail : "",
  };
}

export function createAdminSessionToken(email: string): string {
  const secret = getSecret();
  if (!secret) {
    throw new Error("Admin session secret is not configured.");
  }

  const exp = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token?: string): {
  valid: boolean;
  email?: string;
} {
  const secret = getSecret();
  if (!secret || !token || !token.includes(".")) {
    return { valid: false };
  }

  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { email: string; exp: number };
    if (!decoded.exp || Date.now() > decoded.exp || !decoded.email) {
      return { valid: false };
    }
    return { valid: true, email: decoded.email };
  } catch {
    return { valid: false };
  }
}

export function createOrderReceiptToken(orderId: string): string {
  const secret = getReceiptSecret();
  if (!secret) {
    throw new Error("Receipt signing secret is not configured.");
  }
  const exp = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const payload = Buffer.from(JSON.stringify({ orderId, exp })).toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOrderReceiptToken(
  orderId: string,
  token?: string | null
): boolean {
  const secret = getReceiptSecret();
  if (!secret || !orderId || !token || !token.includes(".")) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { orderId: string; exp: number };
    if (!decoded.exp || Date.now() > decoded.exp) {
      return false;
    }
    return safeEqual(decoded.orderId, orderId);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<{
  authenticated: boolean;
  email?: string;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifyAdminSessionToken(token);
  return { authenticated: verified.valid, email: verified.email };
}
