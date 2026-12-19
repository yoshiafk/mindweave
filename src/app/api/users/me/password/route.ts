import { after, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { changePasswordSchema } from "@/lib/validators/auth";
import { logAudit } from "@/lib/audit";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { sendPasswordChangedEmail } from "@/lib/email";

export async function PUT(req: Request) {
  try {
    const authResult = await requireAuth();
    if ("error" in authResult) {
      return authResult.error;
    }

    const { user } = authResult;
    const userId = parseInt(user.id, 10);

    if (isNaN(userId)) {
      return NextResponse.json({ success: false, message: "Invalid user session ID" }, { status: 400 });
    }

    const rl = await checkLoginRateLimit(`pw:${userId}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Too many password change attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = changePasswordSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Invalid fields", errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = result.data;

    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!isPasswordValid) {
      await logAudit({
        userId: dbUser.id,
        action: "change_password",
        resourceType: "user",
        resourceId: dbUser.id,
        status: "failed",
        errorMessage: "Incorrect current password",
      });

      return NextResponse.json(
        { success: false, message: "Incorrect current password" },
        { status: 400 }
      );
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { passwordHash: newHashedPassword },
    });

    after(async () => {
      await Promise.all([
        logAudit({
          userId: dbUser.id,
          action: "change_password",
          resourceType: "user",
          resourceId: dbUser.id,
          status: "success",
        }),
        sendPasswordChangedEmail({
          to: dbUser.email,
          name: dbUser.name,
        }),
      ]);
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("PUT /api/users/me/password error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
