import prisma from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { sendPremiumThankYouEmail } from "@/lib/email";

const EMAIL_DEDUP_WINDOW_MS = 10 * 60 * 1000;

/**
 * Normalized Polar subscription shape shared by the webhook handler and the
 * checkout sync endpoint. Accepts both the SDK's camelCase objects and the raw
 * snake_case JSON that Polar posts to webhooks.
 */
export interface NormalizedPolarSubscription {
  id: string;
  status: string;
  recurringInterval: string;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: Date | null;
  metadata: Record<string, unknown>;
  customerExternalId: string | null;
}

type Loose = Record<string, unknown>;

function pick(obj: Loose, camel: string, snake: string): unknown {
  return obj[camel] !== undefined ? obj[camel] : obj[snake];
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function normalizePolarSubscription(raw: unknown): NormalizedPolarSubscription {
  const o = (raw ?? {}) as Loose;
  const customer = (o.customer ?? {}) as Loose;
  const ext = pick(customer, "externalId", "external_id");

  return {
    id: String(o.id ?? ""),
    status: String(o.status ?? ""),
    recurringInterval: String(pick(o, "recurringInterval", "recurring_interval") ?? "month"),
    currentPeriodStart: toDate(pick(o, "currentPeriodStart", "current_period_start")),
    currentPeriodEnd: toDate(pick(o, "currentPeriodEnd", "current_period_end")),
    cancelAtPeriodEnd: Boolean(pick(o, "cancelAtPeriodEnd", "cancel_at_period_end")),
    canceledAt: toDate(pick(o, "canceledAt", "canceled_at")),
    metadata: (o.metadata ?? {}) as Record<string, unknown>,
    customerExternalId: typeof ext === "string" ? ext : null,
  };
}

export function resolvePolarUserId(sub: NormalizedPolarSubscription): number | null {
  const rawMeta = sub.metadata.userId;
  const candidate =
    typeof rawMeta === "string" || typeof rawMeta === "number"
      ? String(rawMeta)
      : sub.customerExternalId;

  if (!candidate) return null;
  const parsed = parseInt(candidate, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function resolveBillingCycle(sub: NormalizedPolarSubscription): string {
  const metaCycle = sub.metadata.billingCycle;
  if (metaCycle === "monthly" || metaCycle === "annual") return metaCycle;
  return sub.recurringInterval === "year" ? "annual" : "monthly";
}

/**
 * Writes a Polar subscription into the local database and promotes the user
 * to the premium role when it is active. Never downgrades the master role.
 * Returns the resolved user id, or null when the owner could not be determined.
 */
export async function applyPolarSubscription(
  sub: NormalizedPolarSubscription,
  options: { userIdHint?: number; audit?: boolean } = {}
): Promise<number | null> {
  let userId = resolvePolarUserId(sub) ?? options.userIdHint ?? null;

  if (userId === null) {
    const existing = await prisma.subscription.findFirst({
      where: { paymentProviderId: sub.id },
      select: { userId: true },
    });
    userId = existing?.userId ?? null;
  }
  if (userId === null) return null;

  const [dbUser, premiumRole, previous] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, include: { role: true } }),
    prisma.role.findUnique({ where: { name: "premium_user" } }),
    prisma.subscription.findUnique({ where: { userId }, select: { subscriptionTier: true } }),
  ]);
  if (!dbUser) return null;

  const isActive = sub.status === "active" || sub.status === "trialing";
  const billingCycle = resolveBillingCycle(sub);
  const data = {
    subscriptionTier: isActive ? "premium" : "free",
    status: isActive ? "active" : sub.status,
    paymentProvider: "polar",
    paymentProviderId: sub.id,
    billingCycle,
    currentPeriodStart: sub.currentPeriodStart,
    currentPeriodEnd: sub.currentPeriodEnd,
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    cancelledAt: sub.canceledAt,
  };

  await prisma.$transaction([
    prisma.subscription.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    }),
    ...(isActive && premiumRole && dbUser.role.name !== "master"
      ? [
          prisma.user.update({
            where: { id: userId },
            data: { roleId: premiumRole.id, subscriptionTier: "premium" },
          }),
        ]
      : []),
  ]);

  if (isActive && options.audit !== false && previous?.subscriptionTier !== "premium") {
    await logAudit({
      userId,
      action: "subscription_upgraded",
      resourceType: "subscription",
      status: "success",
    });

    if (dbUser.email) {
      const recentEmail = prisma.auditLog?.findFirst
        ? await prisma.auditLog.findFirst({
            where: {
              userId,
              action: "email_premium_thank_you",
              createdAt: { gte: new Date(Date.now() - EMAIL_DEDUP_WINDOW_MS) },
            },
            select: { id: true },
          })
        : null;

      if (!recentEmail) {
        await logAudit({
          userId,
          action: "email_premium_thank_you",
          resourceType: "subscription",
          status: "success",
        });
        await sendPremiumThankYouEmail({
          to: dbUser.email,
          name: dbUser.name || "there",
          billingCycle: billingCycle === "annual" ? "annual" : "monthly",
          renewalDate: sub.currentPeriodEnd,
        });
      }
    }
  }

  return userId;
}
