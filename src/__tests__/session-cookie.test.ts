import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { decode } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { applySessionCookie, mintSessionCookie } from "@/lib/session-cookie";

describe("session-cookie helpers", () => {
  const originalAuthSecret = process.env.AUTH_SECRET;
  const originalAuthUrl = process.env.AUTH_URL;
  const originalNextAuthSecret = process.env.NEXTAUTH_SECRET;
  const originalNextAuthUrl = process.env.NEXTAUTH_URL;

  const basePayload = {
    id: "42",
    email: "reader@example.com",
    name: "Reader",
    role: "user",
    subscriptionTier: "free",
    permissions: ["write_entry"],
    isVerified: false,
    onboardingCompleted: true,
  };

  beforeEach(() => {
    delete process.env.AUTH_URL;
    delete process.env.NEXTAUTH_URL;
    delete process.env.NEXTAUTH_SECRET;
    process.env.AUTH_SECRET = "test-secret-for-session-cookie-unit-tests";
  });

  afterEach(() => {
    if (originalAuthSecret === undefined) delete process.env.AUTH_SECRET;
    else process.env.AUTH_SECRET = originalAuthSecret;
    if (originalAuthUrl === undefined) delete process.env.AUTH_URL;
    else process.env.AUTH_URL = originalAuthUrl;
    if (originalNextAuthSecret === undefined) delete process.env.NEXTAUTH_SECRET;
    else process.env.NEXTAUTH_SECRET = originalNextAuthSecret;
    if (originalNextAuthUrl === undefined) delete process.env.NEXTAUTH_URL;
    else process.env.NEXTAUTH_URL = originalNextAuthUrl;
  });

  it("returns null when AUTH_SECRET is missing", async () => {
    delete process.env.AUTH_SECRET;
    const req = new Request("http://localhost:3000/api/onboarding/complete");
    expect(await mintSessionCookie(req, basePayload)).toBeNull();
  });

  it("mints a non-secure cookie on http localhost with onboardingCompleted and syncedAt", async () => {
    const req = new Request("http://localhost:3000/api/onboarding/complete");
    const cookie = await mintSessionCookie(req, basePayload);
    expect(cookie).not.toBeNull();
    expect(cookie?.name).toBe("authjs.session-token");
    expect(cookie?.secure).toBe(false);

    const decoded = await decode({
      token: cookie!.value,
      secret: process.env.AUTH_SECRET!,
      salt: cookie!.name,
    });
    expect(decoded?.sub).toBe("42");
    expect(decoded?.onboardingCompleted).toBe(true);
    expect(typeof decoded?.syncedAt).toBe("number");
  });

  it("mints a __Secure- cookie on https requests and attaches it to NextResponse", async () => {
    const req = new Request("https://mindweave.yoshiafk.dev/api/auth/register", {
      headers: { "x-forwarded-proto": "https" },
    });
    const cookie = await mintSessionCookie(req, { ...basePayload, onboardingCompleted: false });
    expect(cookie?.name).toBe("__Secure-authjs.session-token");
    expect(cookie?.secure).toBe(true);

    const res = NextResponse.json({ ok: true });
    applySessionCookie(res, cookie);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("__Secure-authjs.session-token=");
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("secure");
  });
});
