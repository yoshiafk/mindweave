import { Webhook, WebhookVerificationError } from "standardwebhooks";

export class PolarSignatureError extends Error {}

/**
 * Verifies a Polar (Standard Webhooks) delivery and returns the parsed JSON.
 *
 * Polar's SDK helper derives the signing key from the UTF-8 bytes of the secret.
 * Secrets in the `whsec_<base64>` form are standard-webhooks keys, so they are
 * also tried with the usual prefix-strip and base64 decode. Whichever key
 * matches the signature wins.
 */
export function verifyPolarWebhook(
  rawBody: string,
  headers: Record<string, string>,
  secret: string
): { event: { type: string; data: unknown }; strategy: "utf8" | "standard" } {
  const candidates: { strategy: "utf8" | "standard"; key: string }[] = [
    { strategy: "utf8", key: Buffer.from(secret, "utf-8").toString("base64") },
  ];
  if (secret.startsWith("whsec_")) {
    candidates.push({ strategy: "standard", key: secret });
  }

  let lastError = "Signature verification failed";
  for (const { strategy, key } of candidates) {
    try {
      const parsed = new Webhook(key).verify(rawBody, headers) as {
        type: string;
        data: unknown;
      };
      return { event: parsed, strategy };
    } catch (error) {
      if (error instanceof WebhookVerificationError) {
        lastError = error.message;
        continue;
      }
      throw error;
    }
  }
  throw new PolarSignatureError(lastError);
}
