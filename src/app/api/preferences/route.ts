import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { updatePreferencesSchema } from "@/lib/validators/preferences";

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

    return NextResponse.json({ success: true, data: prefs });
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

    const updated = await prisma.userPreference.upsert({
      where: { userId },
      update: parsed.data,
      create: {
        userId,
        theme: "light",
        ...parsed.data,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("PUT /api/preferences error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update preferences" },
      { status: 500 }
    );
  }
}
