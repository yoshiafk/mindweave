import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { completeOnboardingSchema } from "@/lib/validators/onboarding";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  try {
    const body = await req.json();
    const parsed = completeOnboardingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid onboarding data", errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { aiInvolvementLevel, journeyReason } = parsed.data;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: {
          onboardingCompleted: true,
          journeyReason: journeyReason ?? null,
        },
      }),
      prisma.userPreference.upsert({
        where: { userId },
        update: { aiInvolvementLevel },
        create: {
          userId,
          aiInvolvementLevel,
        },
      }),
    ]);

    await logAudit({
      userId,
      action: "complete_onboarding",
      resourceType: "user",
      resourceId: userId,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      data: {
        onboardingCompleted: true,
        aiInvolvementLevel,
        journeyReason: journeyReason ?? null,
      },
    });
  } catch (error) {
    console.error("Onboarding completion error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to complete onboarding. Please try again." },
      { status: 500 }
    );
  }
}
