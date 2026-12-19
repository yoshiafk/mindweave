import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import {
  applyPolarSubscription,
  normalizePolarSubscription,
} from "@/lib/billing";
import { PolarSignatureError, verifyPolarWebhook } from "@/lib/polar-webhook";
import {
  sendSubscriptionCanceledEmail,
  sendSubscriptionEndedEmail,
} from "@/lib/email";

const EMAIL_DEDUP_WINDOW_MS = 10 * 60 * 1000;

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

  let event: { type: string; data: unknown };
  try {
    event = verifyPolarWebhook(rawBody, headers, webhookSecret).event;
  } catch (error) {
    if (error instanceof PolarSignatureError) {
      console.error("Polar webhook signature rejected:", error.message);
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
        const sub = normalizePolarSubscription(event.data);
        await applyPolarSubscription(sub, { audit: event.type !== "subscription.updated" });
        break;
      }

      case "subscription.canceled": {
        const sub = normalizePolarSubscription(event.data);
        const existing = await prisma.subscription.findFirst({
          where: { paymentProviderId: sub.id },
          include: { user: { select: { email: true, name: true } } },
        });
        if (!existing) break;

        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            cancelAtPeriodEnd: true,
            cancelledAt: sub.canceledAt ?? new Date(),
          },
        });

        if (!existing.cancelAtPeriodEnd && existing.user?.email) {
          const recentEmail = await prisma.auditLog.findFirst({
            where: {
              userId: existing.userId,
              action: "email_subscription_canceled",
              createdAt: { gte: new Date(Date.now() - EMAIL_DEDUP_WINDOW_MS) },
            },
            select: { id: true },
          });
          if (!recentEmail) {
            await logAudit({
              userId: existing.userId,
              action: "email_subscription_canceled",
              resourceType: "subscription",
              resourceId: existing.id,
              status: "success",
            });
            await sendSubscriptionCanceledEmail({
              to: existing.user.email,
              name: existing.user.name,
              accessUntilDate: sub.currentPeriodEnd ?? existing.currentPeriodEnd,
            });
          }
        }
        break;
      }

      case "subscription.revoked": {
        const sub = normalizePolarSubscription(event.data);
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

        if (existing.status !== "cancelled" && existing.user.email) {
          await sendSubscriptionEndedEmail({
            to: existing.user.email,
            name: existing.user.name,
          });
        }
        break;
      }

      case "order.paid": {
        const order = (event.data ?? {}) as { id?: string };
        await logAudit({
          action: "order_paid",
          resourceType: "subscription",
          status: "success",
          errorMessage: `Polar order ${order.id ?? "unknown"} paid`,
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
