import { after, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { createVerificationToken } from "@/lib/email-verification";
import { sendWelcomeVerificationEmail } from "@/lib/email";

export async function POST() {
  const authResult = await requireAuth(undefined, { fresh: true });
  if ("error" in authResult) return authResult.error;

  const userId = parseInt(authResult.user.id, 10);
  if (Number.isNaN(userId)) {
    return NextResponse.json(
      { success: false, message: "Invalid user session ID" },
      { status: 400 }
    );
  }

  try {
    const rl = await checkLoginRateLimit(`resend-verify:${userId}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Please wait a few minutes before requesting another link." },
        { status: 429 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, isVerified: true },
    });

    if (!dbUser) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    if (dbUser.isVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        message: "Your email is already confirmed.",
      });
    }

    const verification = createVerificationToken();
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { verificationToken: verification.storedValue },
    });

    after(async () => {
      await sendWelcomeVerificationEmail({
        to: dbUser.email,
        name: dbUser.name,
        token: verification.rawToken,
      });
    });

    return NextResponse.json({
      success: true,
      message: "A new confirmation link has been sent to your email.",
    });
  } catch (error) {
    console.error("POST /api/auth/resend-verification error:", error);
    return NextResponse.json(
      { success: false, message: "Could not send a confirmation email right now." },
      { status: 500 }
    );
  }
}
