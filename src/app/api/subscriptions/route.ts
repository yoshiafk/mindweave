import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { isPolarConfigured, PLANS } from "@/lib/polar";

export async function GET() {
  const authResult = await requireAuth(undefined, { fresh: true });
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    return NextResponse.json({
      success: true,
      data: {
        subscription,
        tier: authResult.user.subscriptionTier,
        permissions: authResult.user.permissions,
        billingConfigured: isPolarConfigured(),
        plans: {
          monthly: {
            name: PLANS.monthly.name,
            price: PLANS.monthly.price,
            interval: PLANS.monthly.interval,
          },
          annual: {
            name: PLANS.annual.name,
            price: PLANS.annual.price,
            interval: PLANS.annual.interval,
            monthlyEquivalent: PLANS.annual.monthlyEquivalent,
            savingsLabel: PLANS.annual.savingsLabel,
          },
        },
      },
    });
  } catch (error) {
    console.error("GET /api/subscriptions error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load subscription details" },
      { status: 500 }
    );
  }
}
