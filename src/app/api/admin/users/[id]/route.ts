import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { logAudit } from "@/lib/audit";

const updateUserSchema = z.object({
  subscriptionTier: z.enum(["free", "premium", "master"]).optional(),
  roleName: z.enum(["user", "premium_user", "master"]).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth([PERMISSIONS.ADMIN_ACCESS], { fresh: true });
  if ("error" in authResult) return authResult.error;
  const adminId = parseInt(authResult.user.id, 10);

  const { id } = await params;
  const targetId = parseInt(id, 10);
  if (isNaN(targetId)) {
    return NextResponse.json({ success: false, message: "Invalid user ID" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: "Invalid update payload" }, { status: 400 });
    }

    if (targetId === adminId && parsed.data.isActive === false) {
      return NextResponse.json(
        { success: false, message: "You cannot deactivate your own admin account." },
        { status: 400 }
      );
    }

    if (targetId === adminId && parsed.data.roleName && parsed.data.roleName !== "master") {
      return NextResponse.json(
        { success: false, message: "You cannot remove your own master role." },
        { status: 400 }
      );
    }

    const updateData: {
      subscriptionTier?: string;
      roleId?: number;
      isActive?: boolean;
      isVerified?: boolean;
      verificationToken?: string | null;
    } = {};

    if (parsed.data.subscriptionTier !== undefined) {
      updateData.subscriptionTier = parsed.data.subscriptionTier;
    }
    if (parsed.data.isActive !== undefined) {
      updateData.isActive = parsed.data.isActive;
    }
    if (parsed.data.isVerified !== undefined) {
      updateData.isVerified = parsed.data.isVerified;
      if (parsed.data.isVerified) {
        updateData.verificationToken = null;
      }
    }
    if (parsed.data.roleName) {
      const role = await prisma.role.findUnique({ where: { name: parsed.data.roleName } });
      if (!role) {
        return NextResponse.json({ success: false, message: "Role not found" }, { status: 404 });
      }
      updateData.roleId = role.id;
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        subscriptionTier: true,
        isActive: true,
        isVerified: true,
        role: { select: { name: true } },
      },
    });

    await logAudit({
      userId: adminId,
      action: "admin_update_user",
      resourceType: "user",
      resourceId: targetId,
      status: "success",
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT /api/admin/users/[id] error:", error);
    return NextResponse.json({ success: false, message: "Failed to update user" }, { status: 500 });
  }
}
