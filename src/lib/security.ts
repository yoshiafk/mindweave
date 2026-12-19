import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Computes a lowercase hex SHA-256 digest for storing sensitive tokens at rest.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/**
 * Compares a Bearer Authorization header against an expected secret in constant time
 * by hashing both sides to equal-length SHA-256 digests before timingSafeEqual.
 */
export function timingSafeBearerCheck(
  authHeader: string | null | undefined,
  expectedSecret: string | undefined
): boolean {
  if (!authHeader || !expectedSecret) return false;
  const expected = `Bearer ${expectedSecret.trim()}`;
  const a = createHash("sha256").update(authHeader, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

/**
 * Allows only relative same-origin redirect paths to prevent open redirects.
 */
export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/journal"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Escapes HTML special characters before interpolating user-controlled values into HTML emails.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Extracts a client IP address safely from common proxy headers.
 */
export function getClientIp(req: Request): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = realIp || forwarded || "";
  // Basic allowlist of IPv4/IPv6 characters to guard rate-limit keys.
  if (candidate && /^[0-9a-fA-F.:]{3,45}$/.test(candidate)) {
    return candidate;
  }
  return "unknown";
}
