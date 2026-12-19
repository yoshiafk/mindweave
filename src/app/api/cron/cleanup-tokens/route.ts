import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { timingSafeBearerCheck } from "@/lib/security";
import { parseStoredVerificationToken } from "@/lib/email-verification";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!timingSafeBearerCheck(authHeader, process.env.CRON_SECRET)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const nowMs = now.getTime();
    const [deletedTokens, clearedResets, usersWithVerifyTokens] = await Promise.all([
      prisma.refreshToken.deleteMany({
        where: { expiresAt: { lt: now } },
      }),
      prisma.user.updateMany({
        where: {
          resetPasswordExpires: { lt: now },
          resetPasswordToken: { not: null },
        },
        data: {
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      }),
      prisma.user.findMany({
        where: { verificationToken: { not: null } },
        select: { id: true, verificationToken: true },
      }),
    ]);

    const expiredVerifyIds = usersWithVerifyTokens
      .filter((u) => {
        const parsed = parseStoredVerificationToken(u.verificationToken);
        return !parsed || parsed.expiresAtMs < nowMs;
      })
      .map((u) => u.id);

    const clearedVerifications =
      expiredVerifyIds.length > 0
        ? await prisma.user.updateMany({
            where: { id: { in: expiredVerifyIds } },
            data: { verificationToken: null },
          })
        : { count: 0 };

    return NextResponse.json({
      success: true,
      deletedRefreshTokens: deletedTokens.count,
      clearedResetTokens: clearedResets.count,
      clearedVerificationTokens: clearedVerifications.count,
    });
  } catch (error) {
    console.error("Cleanup tokens cron failed:", error);
    return NextResponse.json({ success: false, message: "Cron failed" }, { status: 500 });
  }
}
