import crypto from "node:crypto";
import { nanoid } from "nanoid";
import { hashToken } from "@/lib/security";

export const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export interface CreatedVerificationToken {
  rawToken: string;
  storedValue: string;
  expiresAt: Date;
}

export interface ParsedVerificationToken {
  hash: string;
  expiresAtMs: number;
}

const HEX_SHA256_REGEX = /^[0-9a-f]{64}$/i;

/**
 * Generates an email confirmation token formatted for storage in User.verificationToken
 * as "<sha256-hex>:<expiresAtMs>" so no schema migration is required.
 */
export function createVerificationToken(now = Date.now()): CreatedVerificationToken {
  const rawToken = nanoid(32);
  const hash = hashToken(rawToken);
  const expiresAtMs = now + VERIFICATION_TOKEN_TTL_MS;
  return {
    rawToken,
    storedValue: `${hash}:${expiresAtMs}`,
    expiresAt: new Date(expiresAtMs),
  };
}

/**
 * Parses a stored "<sha256-hex>:<expiresAtMs>" token string.
 */
export function parseStoredVerificationToken(
  storedValue: string | null | undefined
): ParsedVerificationToken | null {
  if (!storedValue || typeof storedValue !== "string") return null;
  const parts = storedValue.split(":");
  if (parts.length !== 2) return null;

  const [hash, rawExpires] = parts;
  if (!HEX_SHA256_REGEX.test(hash)) return null;
  if (!/^\d+$/.test(rawExpires)) return null;

  const expiresAtMs = Number(rawExpires);
  if (!Number.isSafeInteger(expiresAtMs) || expiresAtMs <= 0) return null;

  return { hash: hash.toLowerCase(), expiresAtMs };
}

/**
 * Returns the "<sha256-hex>:" prefix for Prisma startsWith lookups.
 */
export function getVerificationLookupPrefix(rawToken: string): string {
  return `${hashToken(rawToken)}:`;
}

/**
 * Validates a raw confirmation token against a stored value using constant-time comparison
 * and enforces the 24-hour expiration window.
 */
export function isVerificationTokenValid(
  rawToken: string,
  storedValue: string | null | undefined,
  now = Date.now()
): boolean {
  if (!rawToken || typeof rawToken !== "string") return false;
  const parsed = parseStoredVerificationToken(storedValue);
  if (!parsed) return false;
  if (now >= parsed.expiresAtMs) return false;

  const candidateBuf = Buffer.from(hashToken(rawToken), "hex");
  const expectedBuf = Buffer.from(parsed.hash, "hex");
  if (candidateBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}
