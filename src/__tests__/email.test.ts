import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockSend } = vi.hoisted(() => ({
  mockSend: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: class MockResend {
    emails = {
      send: mockSend,
    };
  },
}));

import {
  VERIFICATION_TOKEN_TTL_MS,
  createVerificationToken,
  getVerificationLookupPrefix,
  isVerificationTokenValid,
  parseStoredVerificationToken,
} from "@/lib/email-verification";
import {
  buildAccountClosedEmail,
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildPremiumThankYouEmail,
  buildSubscriptionCanceledEmail,
  buildSubscriptionEndedEmail,
  buildWeeklyStoryReadyEmail,
  buildWelcomeVerificationEmail,
} from "@/lib/email-templates";
import { sendEmail } from "@/lib/email";

describe("email-verification token helpers", () => {
  it("creates, parses, and validates a fresh token", () => {
    const now = 1_700_000_000_000;
    const created = createVerificationToken(now);
    expect(created.rawToken.length).toBeGreaterThanOrEqual(32);
    expect(created.expiresAt.getTime()).toBe(now + VERIFICATION_TOKEN_TTL_MS);

    const parsed = parseStoredVerificationToken(created.storedValue);
    expect(parsed).not.toBeNull();
    expect(parsed?.expiresAtMs).toBe(now + VERIFICATION_TOKEN_TTL_MS);
    expect(created.storedValue.startsWith(getVerificationLookupPrefix(created.rawToken))).toBe(true);
    expect(isVerificationTokenValid(created.rawToken, created.storedValue, now + 1000)).toBe(true);
  });

  it("rejects wrong, malformed, and expired tokens", () => {
    const now = 1_700_000_000_000;
    const created = createVerificationToken(now);

    expect(isVerificationTokenValid("wrong-token-value", created.storedValue, now)).toBe(false);
    expect(isVerificationTokenValid(created.rawToken, "not-a-valid-stored-value", now)).toBe(false);
    expect(isVerificationTokenValid(created.rawToken, null, now)).toBe(false);
    expect(parseStoredVerificationToken("abc:notanumber")).toBeNull();
    expect(
      isVerificationTokenValid(
        created.rawToken,
        created.storedValue,
        now + VERIFICATION_TOKEN_TTL_MS + 1
      )
    ).toBe(false);
  });
});

describe("email-templates", () => {
  it("renders all 8 email types cleanly with HTML escaping and no em dashes", () => {
    const xssName = '<script>alert("xss")</script>';
    const emails = [
      buildWelcomeVerificationEmail({
        name: xssName,
        verifyUrl: "https://mindweave.yoshiafk.dev/verify-email?token=abc",
      }),
      buildPasswordResetEmail({
        name: xssName,
        resetUrl: "https://mindweave.yoshiafk.dev/reset-password?token=xyz",
      }),
      buildPasswordChangedEmail({
        name: xssName,
        forgotPasswordUrl: "https://mindweave.yoshiafk.dev/forgot-password",
      }),
      buildAccountClosedEmail({ name: xssName }),
      buildPremiumThankYouEmail({
        name: xssName,
        billingCycle: "annual",
        renewalDate: new Date("2027-12-19T00:00:00.000Z"),
        journalUrl: "https://mindweave.yoshiafk.dev/journal",
        subscriptionUrl: "https://mindweave.yoshiafk.dev/settings/subscription",
      }),
      buildSubscriptionCanceledEmail({
        name: xssName,
        accessUntilDate: new Date("2027-01-19T00:00:00.000Z"),
        subscriptionUrl: "https://mindweave.yoshiafk.dev/settings/subscription",
      }),
      buildSubscriptionEndedEmail({
        name: xssName,
        pricingUrl: "https://mindweave.yoshiafk.dev/pricing",
        journalUrl: "https://mindweave.yoshiafk.dev/journal",
      }),
      buildWeeklyStoryReadyEmail({
        name: xssName,
        storyTitle: 'A Quiet Week <img src=x onerror=alert(1)>',
        storyUrl: "https://mindweave.yoshiafk.dev/stories/42",
        settingsUrl: "https://mindweave.yoshiafk.dev/settings",
      }),
    ];

    for (const email of emails) {
      expect(email.subject.length).toBeGreaterThan(5);
      expect(email.html).toContain("MindWeave");
      expect(email.html).not.toContain("<script>");
      expect(email.html).toContain("&lt;script&gt;");
      expect(email.html).not.toContain("—");
      expect(email.text).not.toContain("—");
      expect(email.text.length).toBeGreaterThan(40);
    }

    const weekly = emails[7];
    expect(weekly.html).not.toContain("<img src=x");
    expect(weekly.html).toContain("https://mindweave.yoshiafk.dev/stories/42");
    expect(weekly.html).toContain("never include journal text");

    const thankYou = emails[4];
    expect(thankYou.html).toContain("Annual");
    expect(thankYou.html).toContain("December 19, 2027");
    expect(thankYou.html).toContain("https://mindweave.yoshiafk.dev/journal");
  });
});

describe("sendEmail delivery wrapper", () => {
  const originalKey = process.env.RESEND_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.RESEND_API_KEY;
    } else {
      process.env.RESEND_API_KEY = originalKey;
    }
  });

  it("skips cleanly with console log when RESEND_API_KEY is unset", async () => {
    delete process.env.RESEND_API_KEY;
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const res = await sendEmail({
      to: "user@example.com",
      subject: "Hello",
      html: "<p>Hello</p>",
      text: "Hello",
      tag: "test",
    });

    expect(res).toEqual({ sent: false, skipped: true });
    expect(mockSend).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it("sends via Resend when configured and returns sent: true", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    mockSend.mockResolvedValue({ data: { id: "email_1" }, error: null });

    const res = await sendEmail({
      to: "user@example.com",
      subject: "Welcome",
      html: "<p>Welcome</p>",
      text: "Welcome",
      tag: "welcome",
    });

    expect(res).toEqual({ sent: true });
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it("catches Resend errors gracefully without throwing", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    mockSend.mockRejectedValue(new Error("Network down"));
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await sendEmail({
      to: "user@example.com",
      subject: "Welcome",
      html: "<p>Welcome</p>",
      text: "Welcome",
      tag: "welcome",
    });

    expect(res).toEqual({ sent: false, error: "Network down" });
    errSpy.mockRestore();
  });
});
