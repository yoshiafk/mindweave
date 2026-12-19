import { after, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/security";
import {
  getVerificationLookupPrefix,
  isVerificationTokenValid,
} from "@/lib/email-verification";

const verifyEmailSchema = z.object({
  token: z.string().min(16).max(128),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = await checkLoginRateLimit(`verify:${ip}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Too many attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = verifyEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "This confirmation link is invalid or has expired." },
        { status: 400 }
      );
    }

    const { token } = parsed.data;
    const prefix = getVerificationLookupPrefix(token);

    const user = await prisma.user.findFirst({
      where: {
        verificationToken: { startsWith: prefix },
      },
      select: {
        id: true,
        isVerified: true,
        verificationToken: true,
      },
    });

    if (!user || !isVerificationTokenValid(token, user.verificationToken)) {
      return NextResponse.json(
        { success: false, message: "This confirmation link is invalid or has expired." },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    after(async () => {
      await logAudit({
        userId: user.id,
        action: "verify_email",
        resourceType: "user",
        resourceId: user.id,
        status: "success",
      });
    });

    return NextResponse.json({
      success: true,
      message: "Your email address is now confirmed.",
    });
  } catch (error) {
    console.error("POST /api/auth/verify-email error:", error);
    return NextResponse.json(
      { success: false, message: "Could not confirm your email address right now." },
      { status: 500 }
    );
  }
}
