import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { getPolar, isPolarConfigured } from "@/lib/polar";

export async function POST() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    if (!isPolarConfigured()) {
      return NextResponse.json(
        { success: false, message: "Polar billing portal is not configured." },
        { status: 503 }
      );
    }

    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription || subscription.subscriptionTier === "free") {
      return NextResponse.json(
        { success: false, message: "No active Polar subscription found for your account." },
        { status: 400 }
      );
    }

    const polar = getPolar();
    const session = await polar.customerSessions.create({
      externalCustomerId: String(userId),
    });

    return NextResponse.json({ success: true, data: { url: session.customerPortalUrl } });
  } catch (error) {
    console.error("POST /api/subscriptions/portal error:", error);
    return NextResponse.json(
      { success: false, message: "Could not open billing portal" },
      { status: 500 }
    );
  }
}
