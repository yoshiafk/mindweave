import { after, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import prisma from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { logAudit } from "@/lib/audit";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { getClientIp, hashToken } from "@/lib/security";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = await checkLoginRateLimit(`forgot:${ip}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = forgotPasswordSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Invalid email address" },
        { status: 400 }
      );
    }

    const { email } = result.data;
    const lowerEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: lowerEmail },
    });

    // Return success for unknown emails to prevent account enumeration.
    if (!user) {
      // Still log a audit event indicating an attempt for non-existent email, but keep it secure
      await logAudit({
        action: "forgot_password_request",
        resourceType: "user",
        status: "success",
        errorMessage: `Attempted reset for non-existent email: ${lowerEmail}`,
      });

      return NextResponse.json({
        success: true,
        message: "If the email is registered, a password reset link has been sent.",
      });
    }

    const token = nanoid(32);
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: expiresAt,
      },
    });

    after(async () => {
      await Promise.all([
        sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          token,
        }),
        logAudit({
          userId: user.id,
          action: "forgot_password_request",
          resourceType: "user",
          resourceId: user.id,
          status: "success",
        }),
      ]);
    });

    return NextResponse.json({
      success: true,
      message: "If the email is registered, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      { success: false, message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
