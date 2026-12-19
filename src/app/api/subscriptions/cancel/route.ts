import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { getPolar, isPolarConfigured } from "@/lib/polar";
import { logAudit } from "@/lib/audit";

export async function POST() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription || subscription.subscriptionTier === "free") {
      return NextResponse.json(
        { success: false, message: "No active paid subscription to cancel." },
        { status: 400 }
      );
    }

    if (
      subscription.paymentProvider === "polar" &&
      subscription.paymentProviderId &&
      isPolarConfigured()
    ) {
      const polar = getPolar();
      await polar.subscriptions.update({
        id: subscription.paymentProviderId,
        subscriptionUpdate: { cancelAtPeriodEnd: true },
      });
    }

    const updated = await prisma.subscription.update({
      where: { userId },
      data: {
        cancelAtPeriodEnd: true,
        cancelledAt: new Date(),
      },
    });

    await logAudit({
      userId,
      action: "cancel_subscription",
      resourceType: "subscription",
      resourceId: updated.id,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Your subscription will cancel at the end of the current billing period.",
    });
  } catch (error) {
    console.error("POST /api/subscriptions/cancel error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to cancel subscription" },
      { status: 500 }
    );
  }
}
