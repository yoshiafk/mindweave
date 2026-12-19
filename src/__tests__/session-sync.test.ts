import { describe, expect, it, vi } from "vitest";
import type { JWT } from "next-auth/jwt";
import {
  SESSION_SYNC_INTERVAL_MS,
  shouldSyncToken,
  syncTokenWithDb,
  type SessionSyncUserRecord,
} from "@/lib/session-sync";

function makeToken(overrides: Partial<JWT> = {}): JWT {
  return {
    id: "42",
    name: "Old Name",
    email: "reader@mindweave.test",
    role: "user",
    subscriptionTier: "free",
    permissions: ["write_entry"],
    isVerified: false,
    onboardingCompleted: true,
    syncedAt: 1_000_000,
    ...overrides,
  };
}

function makeDbUser(
  overrides: Partial<SessionSyncUserRecord> = {}
): SessionSyncUserRecord {
  return {
    name: "Updated Name",
    isActive: true,
    isVerified: true,
    onboardingCompleted: true,
    subscriptionTier: "premium",
    role: {
      name: "premium_user",
      permissions: [
        { permission: { name: "write_entry" } },
        { permission: { name: "view_pattern_insights" } },
        { permission: { name: "generate_monthly_report" } },
      ],
    },
    ...overrides,
  };
}

describe("shouldSyncToken", () => {
  it("syncs when syncedAt is missing, stale, or forced", () => {
    expect(shouldSyncToken({ id: "1", syncedAt: undefined }, false, 10_000)).toBe(true);
    expect(
      shouldSyncToken(
        { id: "1", syncedAt: 1000 },
        false,
        1000 + SESSION_SYNC_INTERVAL_MS
      )
    ).toBe(true);
    expect(shouldSyncToken({ id: "1", syncedAt: 10_000 }, true, 10_500)).toBe(true);
  });

  it("skips sync when token was synced recently and not forced", () => {
    expect(
      shouldSyncToken(
        { id: "1", syncedAt: 10_000 },
        false,
        10_000 + SESSION_SYNC_INTERVAL_MS - 1
      )
    ).toBe(false);
  });
});

describe("syncTokenWithDb", () => {
  it("refreshes subscriptionTier, role, permissions, and onboarding from DB", async () => {
    const token = makeToken({ syncedAt: 0 });
    const loader = vi.fn().mockResolvedValue(makeDbUser());
    const now = 500_000;

    const updated = await syncTokenWithDb(token, loader, { now });

    expect(loader).toHaveBeenCalledWith(42);
    expect(updated).not.toBeNull();
    expect(updated?.name).toBe("Updated Name");
    expect(updated?.role).toBe("premium_user");
    expect(updated?.subscriptionTier).toBe("premium");
    expect(updated?.permissions).toEqual([
      "write_entry",
      "view_pattern_insights",
      "generate_monthly_report",
    ]);
    expect(updated?.isVerified).toBe(true);
    expect(updated?.syncedAt).toBe(now);
  });

  it("returns null when the user is missing or deactivated", async () => {
    const token = makeToken({ syncedAt: 0 });
    expect(await syncTokenWithDb(token, async () => null)).toBeNull();
    expect(
      await syncTokenWithDb(token, async () => makeDbUser({ isActive: false }))
    ).toBeNull();
  });

  it("retains the existing token when the DB lookup throws transiently", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const token = makeToken({ syncedAt: 0 });

    const result = await syncTokenWithDb(token, async () => {
      throw new Error("Connection reset");
    });

    expect(result).toBe(token);
    consoleSpy.mockRestore();
  });
});
