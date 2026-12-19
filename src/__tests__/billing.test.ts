import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPrisma, mockLogAudit } = vi.hoisted(() => ({
  mockPrisma: {
    subscription: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    role: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(async (ops: unknown[]) => ops),
  },
  mockLogAudit: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ default: mockPrisma }));
vi.mock("@/lib/audit", () => ({ logAudit: mockLogAudit }));

import {
  applyPolarSubscription,
  normalizePolarSubscription,
  resolvePolarUserId,
} from "@/lib/billing";

describe("normalizePolarSubscription", () => {
  it("handles snake_case webhook payloads", () => {
    const sub = normalizePolarSubscription({
      id: "sub_abc",
      status: "active",
      recurring_interval: "year",
      current_period_start: "2026-12-19T00:00:00.000Z",
      current_period_end: "2027-12-19T00:00:00.000Z",
      cancel_at_period_end: false,
      canceled_at: null,
      metadata: { userId: "42", billingCycle: "annual" },
      customer: { external_id: "42" },
    });

    expect(sub.id).toBe("sub_abc");
    expect(sub.recurringInterval).toBe("year");
    expect(sub.customerExternalId).toBe("42");
    expect(sub.currentPeriodEnd).toBeInstanceOf(Date);
    expect(resolvePolarUserId(sub)).toBe(42);
  });

  it("handles camelCase SDK objects", () => {
    const sub = normalizePolarSubscription({
      id: "sub_xyz",
      status: "trialing",
      recurringInterval: "month",
      currentPeriodStart: new Date("2026-12-19T00:00:00.000Z"),
      currentPeriodEnd: new Date("2027-01-19T00:00:00.000Z"),
      cancelAtPeriodEnd: true,
      canceledAt: null,
      metadata: {},
      customer: { externalId: "7" },
    });

    expect(sub.cancelAtPeriodEnd).toBe(true);
    expect(resolvePolarUserId(sub)).toBe(7);
  });
});

describe("applyPolarSubscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.role.findUnique.mockResolvedValue({ id: 2, name: "premium_user" });
    mockPrisma.subscription.findUnique.mockResolvedValue({ subscriptionTier: "free" });
  });

  it("promotes a free user to premium and logs an audit event", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 2, role: { name: "user" } });

    const sub = normalizePolarSubscription({
      id: "sub_1",
      status: "active",
      recurring_interval: "year",
      metadata: { userId: "2", billingCycle: "annual" },
    });

    const userId = await applyPolarSubscription(sub);
    expect(userId).toBe(2);
    expect(mockPrisma.subscription.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 2 },
        create: expect.objectContaining({ subscriptionTier: "premium", billingCycle: "annual" }),
      })
    );
    expect(mockPrisma.user.update).toHaveBeenCalledWith({
      where: { id: 2 },
      data: { roleId: 2, subscriptionTier: "premium" },
    });
    expect(mockLogAudit).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 2, action: "subscription_upgraded" })
    );
  });

  it("never downgrades a master user role", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 1, role: { name: "master" } });

    const sub = normalizePolarSubscription({
      id: "sub_m",
      status: "active",
      metadata: { userId: "1" },
    });

    await applyPolarSubscription(sub);
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it("returns null when no user can be resolved", async () => {
    mockPrisma.subscription.findFirst.mockResolvedValue(null);
    const sub = normalizePolarSubscription({ id: "sub_orphan", status: "active", metadata: {} });
    expect(await applyPolarSubscription(sub)).toBeNull();
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });
});
