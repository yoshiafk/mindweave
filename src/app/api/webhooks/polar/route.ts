import { NextResponse } from "next/server";
import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks";
import prisma from "@/lib/prisma";
import { logAudit } from "@/lib/audit";

type PolarSubscriptionPayload = {
  id: string;
  status: string;
  recurringInterval: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt: Date | null;
  metadata?: Record<string, unknown>;
  customer?: { externalId?: string | null };
};

function resolveUserId(sub: PolarSubscriptionPayload): number | null {
  const rawMeta = sub.metadata?.userId;
  const candidate =
    typeof rawMeta === "string" || typeof rawMeta === "number"
      ? String(rawMeta)
      : sub.customer?.externalId ?? null;

  if (!candidate) return null;
  const parsed = parseInt(candidate, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function resolveBillingCycle(sub: PolarSubscriptionPayload): string {
  const metaCycle = sub.metadata?.billingCycle;
  if (metaCycle === "monthly" || metaCycle === "annual") {
    return metaCycle;
  }
  return sub.recurringInterval === "year" ? "annual" : "monthly";
}

export async function POST(req: Request) {
  const webhookSecret = process.env.POLAR_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { success: false, message: "Polar webhook not configured" },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const headers = Object.fromEntries(req.headers.entries());

  let event;
  try {
    event = validateEvent(rawBody, headers, webhookSecret);
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      return NextResponse.json({ success: false, message: "Invalid signature" }, { status: 403 });
    }
    console.error("Polar webhook verification error:", error);
    return NextResponse.json({ success: false, message: "Invalid webhook payload" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "subscription.created":
      case "subscription.active":
      case "subscription.updated": {
        const sub = event.data as PolarSubscriptionPayload;
        let userId = resolveUserId(sub);

        if (userId === null) {
          const existing = await prisma.subscription.findFirst({
            where: { paymentProviderId: sub.id },
            select: { userId: true },
          });
          userId = existing?.userId ?? null;
        }
        if (userId === null) break;

        const [dbUser, premiumRole] = await Promise.all([
          prisma.user.findUnique({ where: { id: userId }, include: { role: true } }),
          prisma.role.findUnique({ where: { name: "premium_user" } }),
        ]);
        if (!dbUser) break;

        const isActive = sub.status === "active" || sub.status === "trialing";
        const billingCycle = resolveBillingCycle(sub);

        await prisma.$transaction([
          prisma.subscription.upsert({
            where: { userId },
            update: {
              subscriptionTier: isActive ? "premium" : "free",
              status: isActive ? "active" : sub.status,
              paymentProvider: "polar",
              paymentProviderId: sub.id,
              billingCycle,
              currentPeriodStart: sub.currentPeriodStart,
              currentPeriodEnd: sub.currentPeriodEnd,
              cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
              cancelledAt: sub.canceledAt,
            },
            create: {
              userId,
              subscriptionTier: isActive ? "premium" : "free",
              status: isActive ? "active" : sub.status,
              paymentProvider: "polar",
              paymentProviderId: sub.id,
              billingCycle,
              currentPeriodStart: sub.currentPeriodStart,
              currentPeriodEnd: sub.currentPeriodEnd,
              cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
              cancelledAt: sub.canceledAt,
            },
          }),
          // Never downgrade master role
          ...(isActive && premiumRole && dbUser.role.name !== "master"
            ? [
                prisma.user.update({
                  where: { id: userId },
                  data: {
                    roleId: premiumRole.id,
                    subscriptionTier: "premium",
                  },
                }),
              ]
            : []),
        ]);

        if (event.type === "subscription.active" || event.type === "subscription.created") {
          await logAudit({
            userId,
            action: "subscription_upgraded",
            resourceType: "subscription",
            status: "success",
          });
        }
        break;
      }

      case "subscription.canceled": {
        const sub = event.data as PolarSubscriptionPayload;
        const existing = await prisma.subscription.findFirst({
          where: { paymentProviderId: sub.id },
        });
        if (!existing) break;

        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            cancelAtPeriodEnd: true,
            cancelledAt: sub.canceledAt ?? new Date(),
          },
        });
        break;
      }

      case "subscription.revoked": {
        const sub = event.data as PolarSubscriptionPayload;
        const existing = await prisma.subscription.findFirst({
          where: { paymentProviderId: sub.id },
          include: { user: { include: { role: true } } },
        });
        if (!existing) break;

        const freeRole = await prisma.role.findUnique({ where: { name: "user" } });

        await prisma.$transaction([
          prisma.subscription.update({
            where: { id: existing.id },
            data: { status: "cancelled", cancelledAt: new Date(), subscriptionTier: "free" },
          }),
          ...(freeRole && existing.user.role.name !== "master"
            ? [
                prisma.user.update({
                  where: { id: existing.userId },
                  data: { roleId: freeRole.id, subscriptionTier: "free" },
                }),
              ]
            : []),
        ]);

        await logAudit({
          userId: existing.userId,
          action: "subscription_cancelled",
          resourceType: "subscription",
          status: "success",
        });
        break;
      }

      case "order.paid": {
        const order = event.data;
        await logAudit({
          action: "order_paid",
          resourceType: "subscription",
          status: "success",
          errorMessage: `Polar order ${order.id} paid`,
        });
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true }, { status: 202 });
  } catch (error) {
    console.error("Polar webhook processing error:", error);
    return NextResponse.json({ success: false, message: "Webhook handler error" }, { status: 500 });
  }
}
