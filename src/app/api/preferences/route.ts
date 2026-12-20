import { NextResponse } from "next/server";
import { Prisma, type UserPreference } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updatePreferencesSchema } from "@/lib/validators/preferences";

function serializePreferences(prefs: UserPreference) {
  const { pinHash, ...safe } = prefs;
  return {
    ...safe,
    hasPinLock: Boolean(pinHash),
  };
}

export async function GET() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const prefs = await prisma.userPreference.upsert({
      where: { userId },
      update: {},
      create: { userId, theme: "light" },
    });

    return NextResponse.json({ success: true, data: serializePreferences(prefs) });
  } catch (error) {
    console.error("GET /api/preferences error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load preferences" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const body = await req.json();
    const parsed = updatePreferencesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid preference values",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { safetyPlan, ...rest } = parsed.data;
    const data: Prisma.UserPreferenceUncheckedUpdateInput = {
      ...rest,
      ...(safetyPlan !== undefined
        ? {
            safetyPlan:
              safetyPlan === null
                ? Prisma.JsonNull
                : (safetyPlan as unknown as Prisma.InputJsonValue),
          }
        : {}),
    };

    const createData: Prisma.UserPreferenceUncheckedCreateInput = {
      userId,
      theme: "light",
      ...rest,
      ...(safetyPlan !== undefined
        ? {
            safetyPlan:
              safetyPlan === null
                ? Prisma.JsonNull
                : (safetyPlan as unknown as Prisma.InputJsonValue),
          }
        : {}),
    };

    const updated = await prisma.userPreference.upsert({
      where: { userId },
      update: data,
      create: createData,
    });

    return NextResponse.json({ success: true, data: serializePreferences(updated) });
  } catch (error) {
    console.error("PUT /api/preferences error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update preferences" },
      { status: 500 }
    );
  }
}
