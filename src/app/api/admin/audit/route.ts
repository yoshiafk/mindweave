import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  action: z.string().trim().min(1).optional(),
  status: z.enum(["success", "failure"]).optional(),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.ADMIN_ACCESS], { fresh: true });
  if ("error" in authResult) return authResult.error;

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Invalid query parameters" },
      { status: 400 }
    );
  }

  const { page, limit, action, status } = parsed.data;
  const where = {
    ...(action ? { action } : {}),
    ...(status ? { status } : {}),
  };

  try {
    const [total, logs, distinctActions] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          action: true,
          resourceType: true,
          resourceId: true,
          ipAddress: true,
          status: true,
          errorMessage: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.auditLog.findMany({
        distinct: ["action"],
        select: { action: true },
        orderBy: { action: "asc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: logs,
      actions: distinctActions.map((row) => row.action),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/audit error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load audit logs" },
      { status: 500 }
    );
  }
}
