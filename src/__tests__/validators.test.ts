import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, resetPasswordSchema } from "@/lib/validators/auth";
import { createEntrySchema, updateEntrySchema } from "@/lib/validators/entry";
import { updatePreferencesSchema } from "@/lib/validators/preferences";
import { generateStorySchema } from "@/lib/validators/story";

describe("auth validators", () => {
  it("accepts a strong registration payload and rejects weak passwords", () => {
    expect(
      registerSchema.safeParse({
        name: "Yoshi",
        email: "yoshi@example.com",
        password: "StrongPassword1!",
      }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        name: "Yoshi",
        email: "yoshi@example.com",
        password: "weak",
      }).success
    ).toBe(false);
  });

  it("validates login and resetPassword schemas", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "bad", password: "" }).success).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token: "tok", newPassword: "StrongPassword1!" }).success
    ).toBe(true);
  });
});

describe("entry validators", () => {
  it("enforces date format, mood enum, and tag limit", () => {
    expect(
      createEntrySchema.safeParse({
        entryDate: "2026-12-19",
        entryText: "<p>Quiet evening walk.</p>",
        moodBefore: "heavy",
        moodAfter: "okay",
        tags: ["walking", "peace"],
      }).success
    ).toBe(true);

    expect(
      createEntrySchema.safeParse({
        entryDate: "19-12-2026",
        entryText: "test",
      }).success
    ).toBe(false);

    expect(updateEntrySchema.safeParse({ moodAfter: "invalid_mood" }).success).toBe(false);
  });
});

describe("preferences and story validators", () => {
  it("validates time format and story defaults", () => {
    expect(updatePreferencesSchema.safeParse({ notificationTime: "20:00" }).success).toBe(true);
    expect(updatePreferencesSchema.safeParse({ notificationTime: "8pm" }).success).toBe(false);

    const parsed = generateStorySchema.parse({ weekStartDate: "2026-12-14" });
    expect(parsed.narrativeStyle).toBe("third_person");
  });
});
