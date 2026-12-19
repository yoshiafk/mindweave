import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Invalid query parameters" },
      { status: 400 }
    );
  }

  const { page, limit } = parsed.data;
  const skip = (page - 1) * limit;

  try {
    const [total, stories] = await Promise.all([
      prisma.weeklyStory.count({ where: { userId } }),
      prisma.weeklyStory.findMany({
        where: { userId },
        orderBy: [{ weekStartDate: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
        select: {
          id: true,
          weekStartDate: true,
          weekEndDate: true,
          storyTitle: true,
          storyContent: true,
          narrativeStyle: true,
          keyThemes: true,
          entryCount: true,
          isFavorited: true,
          emotionalJourney: true,
          createdAt: true,
        },
      }),
    ]);

    const summaries = stories.map(({ storyContent, ...rest }) => ({
      ...rest,
      preview:
        storyContent.length > 180
          ? `${storyContent.slice(0, 180).trim()}…`
          : storyContent,
    }));

    return NextResponse.json({
      success: true,
      data: summaries,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET /api/stories error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load stories" },
      { status: 500 }
    );
  }
}
