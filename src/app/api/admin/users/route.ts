import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().optional(),
  tier: z.enum(["free", "premium", "master"]).optional(),
  active: z.enum(["true", "false"]).optional(),
  verified: z.enum(["true", "false"]).optional(),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.ADMIN_ACCESS], { fresh: true });
  if ("error" in authResult) return authResult.error;

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Invalid query" }, { status: 400 });
  }

  const { page, limit, q, tier, active, verified } = parsed.data;
  const where = {
    ...(tier ? { subscriptionTier: tier } : {}),
    ...(active !== undefined ? { isActive: active === "true" } : {}),
    ...(verified !== undefined ? { isVerified: verified === "true" } : {}),
    ...(q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" as const } },
            { name: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  try {
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          subscriptionTier: true,
          isActive: true,
          isVerified: true,
          lastLogin: true,
          createdAt: true,
          role: { select: { name: true } },
          _count: { select: { entries: true, stories: true } },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: users,
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ success: false, message: "Failed to load users" }, { status: 500 });
  }
}
