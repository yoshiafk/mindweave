import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";

const querySchema = z.object({
  entry_id: z.coerce.number().int().positive().optional(),
  unread_only: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.RECEIVE_AI_REFLECTIONS]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Invalid query" }, { status: 400 });
  }

  const { entry_id, unread_only, page, limit } = parsed.data;
  const where = {
    userId,
    ...(entry_id ? { entryId: entry_id } : {}),
    ...(unread_only === "true" ? { isRead: false } : {}),
  };

  try {
    const [total, reflections] = await Promise.all([
      prisma.aiReflection.count({ where }),
      prisma.aiReflection.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: reflections,
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("GET /api/ai/reflections error:", error);
    return NextResponse.json({ success: false, message: "Failed to load reflections" }, { status: 500 });
  }
}
