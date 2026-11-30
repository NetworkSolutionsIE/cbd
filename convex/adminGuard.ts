/**
 * Shared secret guard for admin-only Convex functions.
 *
 * The public website (including the static build) can call `create` mutations,
 * but reading / updating / deleting submissions and orders requires the
 * ADMIN_API_KEY that only the Next.js server holds.
 */
function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const charA = i < a.length ? a.charCodeAt(i) : 0;
    const charB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= charA ^ charB;
  }
  return diff === 0;
}

export function assertAdminKey(provided: string): void {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected || expected.length === 0 || !constantTimeEqual(provided, expected)) {
    throw new Error("Unauthorized");
  }
}
