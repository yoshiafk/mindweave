import { describe, expect, it } from "vitest";
import {
  escapeHtml,
  getClientIp,
  hashToken,
  sanitizeRedirectPath,
  timingSafeBearerCheck,
} from "@/lib/security";

describe("hashToken", () => {
  it("returns a deterministic 64-character lowercase SHA-256 hex digest", () => {
    const a = hashToken("secret-reset-token");
    const b = hashToken("secret-reset-token");
    const c = hashToken("other-reset-token");

    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});

describe("timingSafeBearerCheck", () => {
  it("accepts matching Bearer token", () => {
    expect(timingSafeBearerCheck("Bearer super-secret", "super-secret")).toBe(true);
  });

  it("trims whitespace on the expected secret", () => {
    expect(timingSafeBearerCheck("Bearer super-secret", "  super-secret\n")).toBe(true);
  });

  it("rejects mismatched token, missing header, missing secret, or non-Bearer scheme", () => {
    expect(timingSafeBearerCheck("Bearer wrong-secret", "super-secret")).toBe(false);
    expect(timingSafeBearerCheck("Basic super-secret", "super-secret")).toBe(false);
    expect(timingSafeBearerCheck(null, "super-secret")).toBe(false);
    expect(timingSafeBearerCheck("Bearer super-secret", undefined)).toBe(false);
    expect(timingSafeBearerCheck("Bearer super-secret", "")).toBe(false);
  });
});

describe("sanitizeRedirectPath", () => {
  it("keeps valid relative application paths", () => {
    expect(sanitizeRedirectPath("/journal")).toBe("/journal");
    expect(sanitizeRedirectPath("/settings/subscription?success=true")).toBe(
      "/settings/subscription?success=true"
    );
  });

  it("blocks external URLs, protocol-relative URLs, backslashes, and control chars", () => {
    expect(sanitizeRedirectPath("https://evil.example.com")).toBe("/journal");
    expect(sanitizeRedirectPath("//evil.example.com/phish")).toBe("/journal");
    expect(sanitizeRedirectPath("/\\evil.example.com")).toBe("/journal");
    expect(sanitizeRedirectPath("/ok\r\nSet-Cookie: a=b")).toBe("/journal");
    expect(sanitizeRedirectPath(null, "/home")).toBe("/home");
    expect(sanitizeRedirectPath("", "/home")).toBe("/home");
  });
});

describe("escapeHtml", () => {
  it("escapes all HTML-sensitive characters", () => {
    expect(escapeHtml(`<img src="x" onerror='alert(1)'> & Co`)).toBe(
      "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp; Co"
    );
  });
});

describe("getClientIp", () => {
  it("prefers x-real-ip, falls back to first x-forwarded-for, and rejects invalid strings", () => {
    const req1 = new Request("http://localhost/test", {
      headers: { "x-real-ip": "203.0.113.10", "x-forwarded-for": "198.51.100.1, 10.0.0.1" },
    });
    expect(getClientIp(req1)).toBe("203.0.113.10");

    const req2 = new Request("http://localhost/test", {
      headers: { "x-forwarded-for": "198.51.100.42, 10.0.0.2" },
    });
    expect(getClientIp(req2)).toBe("198.51.100.42");

    const req3 = new Request("http://localhost/test", {
      headers: { "x-forwarded-for": "not-an-ip<script>" },
    });
    expect(getClientIp(req3)).toBe("unknown");

    const req4 = new Request("http://localhost/test");
    expect(getClientIp(req4)).toBe("unknown");
  });
});
