import { createHash, timingSafeEqual } from "crypto";

export const SESSION_COOKIE_NAME = "ra_admin_session";

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function checkPassword(candidate: string): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  return timingSafeStringEqual(candidate, adminPassword);
}

// Derived from ADMIN_PASSWORD so the cookie never carries the password itself.
export function getSessionToken(): string {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("ADMIN_PASSWORD is not set");
  return createHash("sha256").update(`${adminPassword}:retroactive-session`).digest("hex");
}

export function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    return timingSafeStringEqual(token, getSessionToken());
  } catch {
    return false;
  }
}
