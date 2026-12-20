import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { logAudit } from "@/lib/audit";
import { hashPin, verifyPin } from "@/lib/pin-lock";
import { checkPinRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/security";
import {
  disablePinSchema,
  setPinSchema,
  verifyPinSchema,
} from "@/lib/validators/preferences";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

async function isPinRateLimited(userId: number): Promise<boolean> {
  const redisResult = await checkPinRateLimit(`pin:${userId}`);
  if (redisResult) {
    return !redisResult.success;
  }

  // Fallback DB count when Redis is unavailable (local dev or transient outage).
  const since = new Date(Date.now() - WINDOW_MS);
  const recentFailures = await prisma.auditLog.count({
    where: {
      userId,
      action: "pin_verify_failed",
      status: "failed",
      createdAt: { gte: since },
    },
  });
  return recentFailures >= MAX_FAILED_ATTEMPTS;
}

function tooManyAttemptsResponse() {
  return NextResponse.json(
    {
      success: false,
      message: "Too many PIN attempts. Please wait 15 minutes and try again.",
    },
    { status: 429 }
  );
}

/**
 * POST /api/users/me/pin — Set or change the user's journal privacy PIN.
 */
export async function POST(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);
  const ipAddress = getClientIp(req);

  try {
    const body = await req.json();
    const parsed = setPinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Invalid PIN",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.userPreference.findUnique({
      where: { userId },
      select: { pinHash: true, pinLockTimeoutMinutes: true },
    });

    if (existing?.pinHash) {
      if (await isPinRateLimited(userId)) {
        return tooManyAttemptsResponse();
      }

      if (!parsed.data.currentPin) {
        return NextResponse.json(
          { success: false, message: "Enter your current PIN to change it." },
          { status: 400 }
        );
      }

      if (!verifyPin(parsed.data.currentPin, existing.pinHash)) {
        await logAudit({
          userId,
          action: "pin_verify_failed",
          resourceType: "user_preference",
          ipAddress,
          status: "failed",
          errorMessage: "Incorrect current PIN during update",
        });
        return NextResponse.json(
          { success: false, message: "Current PIN is incorrect." },
          { status: 401 }
        );
      }
    }

    const pinHash = hashPin(parsed.data.pin);
    const timeoutMinutes =
      parsed.data.pinLockTimeoutMinutes ?? existing?.pinLockTimeoutMinutes ?? 5;

    const updated = await prisma.userPreference.upsert({
      where: { userId },
      update: { pinHash, pinLockTimeoutMinutes: timeoutMinutes },
      create: {
        userId,
        theme: "light",
        pinHash,
        pinLockTimeoutMinutes: timeoutMinutes,
      },
      select: { pinLockTimeoutMinutes: true },
    });

    await logAudit({
      userId,
      action: "pin_lock_updated",
      resourceType: "user_preference",
      ipAddress,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      data: {
        hasPinLock: true,
        pinLockTimeoutMinutes: updated.pinLockTimeoutMinutes,
      },
    });
  } catch (error) {
    console.error("POST /api/users/me/pin error:", error);
    return NextResponse.json(
      { success: false, message: "Could not save PIN lock" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/me/pin — Verify PIN to unlock the journal screen.
 */
export async function PUT(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);
  const ipAddress = getClientIp(req);

  try {
    if (await isPinRateLimited(userId)) {
      return tooManyAttemptsResponse();
    }

    const body = await req.json();
    const parsed = verifyPinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "PIN must be 4 to 6 digits." },
        { status: 400 }
      );
    }

    const prefs = await prisma.userPreference.findUnique({
      where: { userId },
      select: { pinHash: true },
    });

    if (!prefs?.pinHash) {
      return NextResponse.json({
        success: true,
        data: { unlocked: true },
      });
    }

    if (!verifyPin(parsed.data.pin, prefs.pinHash)) {
      await logAudit({
        userId,
        action: "pin_verify_failed",
        resourceType: "user_preference",
        ipAddress,
        status: "failed",
      });
      return NextResponse.json(
        { success: false, message: "Incorrect PIN" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { unlocked: true },
    });
  } catch (error) {
    console.error("PUT /api/users/me/pin error:", error);
    return NextResponse.json(
      { success: false, message: "Could not verify PIN" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/me/pin — Disable PIN lock using current PIN or account password.
 */
export async function DELETE(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);
  const ipAddress = getClientIp(req);

  try {
    if (await isPinRateLimited(userId)) {
      return tooManyAttemptsResponse();
    }

    const body = await req.json();
    const parsed = disablePinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ||
            "Provide your current PIN or account password.",
        },
        { status: 400 }
      );
    }

    const prefs = await prisma.userPreference.findUnique({
      where: { userId },
      select: { pinHash: true },
    });

    if (!prefs?.pinHash) {
      return NextResponse.json({
        success: true,
        data: { hasPinLock: false },
      });
    }

    let verified = false;
    if (parsed.data.currentPin) {
      verified = verifyPin(parsed.data.currentPin, prefs.pinHash);
    } else if (parsed.data.accountPassword) {
      const dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
      });
      if (dbUser?.passwordHash) {
        verified = await bcrypt.compare(parsed.data.accountPassword, dbUser.passwordHash);
      }
    }

    if (!verified) {
      await logAudit({
        userId,
        action: "pin_verify_failed",
        resourceType: "user_preference",
        ipAddress,
        status: "failed",
        errorMessage: "Failed verification while disabling PIN lock",
      });
      return NextResponse.json(
        {
          success: false,
          message: parsed.data.currentPin
            ? "Current PIN is incorrect."
            : "Account password is incorrect.",
        },
        { status: 401 }
      );
    }

    await prisma.userPreference.update({
      where: { userId },
      data: { pinHash: null },
    });

    await logAudit({
      userId,
      action: "pin_lock_disabled",
      resourceType: "user_preference",
      ipAddress,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      data: { hasPinLock: false },
    });
  } catch (error) {
    console.error("DELETE /api/users/me/pin error:", error);
    return NextResponse.json(
      { success: false, message: "Could not disable PIN lock" },
      { status: 500 }
    );
  }
}
