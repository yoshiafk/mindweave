import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { timingSafeBearerCheck } from "@/lib/security";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!timingSafeBearerCheck(authHeader, process.env.CRON_SECRET)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const [deletedTokens, clearedResets] = await Promise.all([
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
    ]);

    return NextResponse.json({
      success: true,
      deletedRefreshTokens: deletedTokens.count,
      clearedResetTokens: clearedResets.count,
    });
  } catch (error) {
    console.error("Cleanup tokens cron failed:", error);
    return NextResponse.json({ success: false, message: "Cron failed" }, { status: 500 });
  }
}
