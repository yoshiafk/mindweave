import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: RouteParams) {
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
    return NextResponse.json({ success: true, data: story });
  } catch (error) {
    console.error("GET /api/stories/[id] error:", error);
    return NextResponse.json({ success: false, message: "Failed to load story" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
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
    await prisma.weeklyStory.delete({ where: { id: storyId } });
    return NextResponse.json({ success: true, message: "Story deleted" });
  } catch (error) {
    console.error("DELETE /api/stories/[id] error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete story" }, { status: 500 });
  }
}
