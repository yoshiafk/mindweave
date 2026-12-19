import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { logAudit } from "@/lib/audit";

const deleteDataSchema = z.object({
  confirmation: z.literal("DELETE MY DATA"),
});

export async function DELETE(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const body = await req.json();
    const parsed = deleteDataSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Please confirm by sending "DELETE MY DATA".' },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.aiReflection.deleteMany({ where: { userId } }),
      prisma.journalEntry.deleteMany({ where: { userId } }),
      prisma.weeklyStory.deleteMany({ where: { userId } }),
      prisma.patternInsight.deleteMany({ where: { userId } }),
      prisma.milestone.deleteMany({ where: { userId } }),
    ]);

    await logAudit({
      userId,
      action: "delete_all_data",
      resourceType: "user",
      resourceId: userId,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      message: "All journal data has been permanently deleted.",
    });
  } catch (error) {
    console.error("DELETE /api/users/me/data error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete user data" },
      { status: 500 }
    );
  }
}
