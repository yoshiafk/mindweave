import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(_req: NextRequest, { params }: RouteParams) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { id } = await params;
  const storyId = parseInt(id, 10);
  if (isNaN(storyId)) {
    return NextResponse.json({ success: false, message: "Invalid story ID" }, { status: 400 });
  }

  try {
    const story = await prisma.weeklyStory.findUnique({ where: { id: storyId } });
    if (!story) {
      return NextResponse.json({ success: false, message: "Story not found" }, { status: 404 });
    }
    if (story.userId !== userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const updated = await prisma.weeklyStory.update({
      where: { id: storyId },
      data: { isFavorited: !story.isFavorited },
      select: { id: true, isFavorited: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT /api/stories/[id]/favorite error:", error);
    return NextResponse.json({ success: false, message: "Failed to update favorite" }, { status: 500 });
  }
}
