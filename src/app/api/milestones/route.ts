import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const milestones = await prisma.milestone.findMany({
      where: { userId },
      orderBy: { achievedAt: "desc" },
    });
    return NextResponse.json({ success: true, data: milestones });
  } catch (error) {
    console.error("GET /api/milestones error:", error);
    return NextResponse.json({ success: false, message: "Failed to load milestones" }, { status: 500 });
  }
}

export async function POST() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    await prisma.milestone.updateMany({
      where: { userId, isViewed: false },
      data: { isViewed: true },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/milestones error:", error);
    return NextResponse.json({ success: false, message: "Failed to update milestones" }, { status: 500 });
  }
}
