import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_KEY_LENGTH = 32;
const PIN_REGEX = /^\d{4,6}$/;
const HASH_PREFIX = "scrypt";

/**
 * Validates that a PIN contains strictly 4 to 6 ASCII digits.
 */
export function isValidPinFormat(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

/**
 * Hashes a 4-6 digit PIN with a random 16-byte salt using Node scrypt.
 * Format: scrypt$<saltHex>$<derivedHex>
 */
export function hashPin(pin: string): string {
  if (!isValidPinFormat(pin)) {
    throw new Error("PIN must be 4 to 6 digits");
  }
  const salt = randomBytes(16);
  const derived = scryptSync(pin, salt, SCRYPT_KEY_LENGTH);
  return `${HASH_PREFIX}$${salt.toString("hex")}$${derived.toString("hex")}`;
}

/**
 * Verifies a plaintext PIN against a stored scrypt hash in constant time.
 * Safely returns false for invalid PIN formats or malformed stored hashes.
 */
export function verifyPin(pin: string, storedHash: string | null | undefined): boolean {
  if (!isValidPinFormat(pin) || !storedHash || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== HASH_PREFIX) {
    return false;
  }

  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex || !/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(hashHex)) {
    return false;
  }

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    if (salt.length < 8 || expected.length !== SCRYPT_KEY_LENGTH) {
      return false;
    }
    const derived = scryptSync(pin, salt, SCRYPT_KEY_LENGTH);
    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
