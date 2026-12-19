import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { id } = await params;
  const reflectionId = parseInt(id, 10);
  if (isNaN(reflectionId)) {
    return NextResponse.json({ success: false, message: "Invalid reflection ID" }, { status: 400 });
  }

  try {
    const reflection = await prisma.aiReflection.findUnique({ where: { id: reflectionId } });
    if (!reflection) {
      return NextResponse.json({ success: false, message: "Reflection not found" }, { status: 404 });
    }
    if (reflection.userId !== userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const updated = await prisma.aiReflection.update({
      where: { id: reflectionId },
      data: { isRead: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("POST /api/ai/reflections/[id]/read error:", error);
    return NextResponse.json({ success: false, message: "Failed to mark reflection read" }, { status: 500 });
  }
}
