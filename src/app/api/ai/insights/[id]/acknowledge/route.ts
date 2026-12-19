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
  const insightId = parseInt(id, 10);
  if (isNaN(insightId)) {
    return NextResponse.json({ success: false, message: "Invalid insight ID" }, { status: 400 });
  }

  try {
    const insight = await prisma.patternInsight.findUnique({ where: { id: insightId } });
    if (!insight) {
      return NextResponse.json({ success: false, message: "Insight not found" }, { status: 404 });
    }
    if (insight.userId !== userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const updated = await prisma.patternInsight.update({
      where: { id: insightId },
      data: { isAcknowledged: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("POST /api/ai/insights/[id]/acknowledge error:", error);
    return NextResponse.json({ success: false, message: "Failed to acknowledge insight" }, { status: 500 });
  }
}
