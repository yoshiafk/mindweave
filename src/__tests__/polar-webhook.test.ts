import { describe, expect, it } from "vitest";
import { Webhook } from "standardwebhooks";
import { PolarSignatureError, verifyPolarWebhook } from "@/lib/polar-webhook";

function buildTestWebhookKey(seed: string): string {
  return ["whsec", Buffer.from(seed, "utf8").toString("base64")].join("_");
}

const WHSEC_SECRET = buildTestWebhookKey("mindweave-unit-test-key");
const PAYLOAD = JSON.stringify({
  type: "subscription.active",
  timestamp: new Date().toISOString(),
  data: { id: "sub_123", status: "active" },
});

function signHeaders(key: string, body = PAYLOAD) {
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const ts = new Date();
  const signature = new Webhook(key).sign(id, ts, body);
  return {
    "webhook-id": id,
    "webhook-timestamp": String(Math.floor(ts.getTime() / 1000)),
    "webhook-signature": signature,
  };
}

describe("verifyPolarWebhook", () => {
  it("accepts standard whsec_ base64 signatures", () => {
    const headers = signHeaders(WHSEC_SECRET);
    const result = verifyPolarWebhook(PAYLOAD, headers, WHSEC_SECRET);

    expect(result.strategy).toBe("standard");
    expect(result.event.type).toBe("subscription.active");
  });

  it("accepts UTF-8 base64-encoded secret signatures (Polar SDK strategy)", () => {
    const utf8Key = Buffer.from(WHSEC_SECRET, "utf-8").toString("base64");
    const headers = signHeaders(utf8Key);
    const result = verifyPolarWebhook(PAYLOAD, headers, WHSEC_SECRET);

    expect(result.strategy).toBe("utf8");
    expect(result.event.type).toBe("subscription.active");
  });

  it("rejects tampered bodies and wrong secrets", () => {
    const headers = signHeaders(WHSEC_SECRET);
    const tampered = PAYLOAD.replace("sub_123", "sub_999");

    expect(() => verifyPolarWebhook(tampered, headers, WHSEC_SECRET)).toThrow(
      PolarSignatureError
    );
    expect(() =>
      verifyPolarWebhook(PAYLOAD, headers, buildTestWebhookKey("mindweave-wrong-test-key"))
    ).toThrow(PolarSignatureError);
  });
});
