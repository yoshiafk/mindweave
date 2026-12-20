import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { isGeminiConfigured } from "@/lib/ai/client";
import { generateFollowUpReflection } from "@/lib/ai/reflection-generator";
import { containsCrisisCue } from "@/lib/crisis-resources";
import { checkFollowUpRateLimit } from "@/lib/rate-limit";
import {
  MAX_REFLECTION_FOLLOW_UP_TURNS,
  type ReflectionFollowUpTurn,
} from "@/types";

const followUpSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Write a short thought to continue.")
    .max(1200, "Keep your follow-up under 1,200 characters."),
});

function normalizeTurns(raw: unknown): ReflectionFollowUpTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is ReflectionFollowUpTurn => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Record<string, unknown>;
    return (
      (candidate.role === "user" || candidate.role === "assistant") &&
      typeof candidate.text === "string" &&
      typeof candidate.createdAt === "string"
    );
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth([PERMISSIONS.RECEIVE_AI_REFLECTIONS]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { id } = await params;
  const reflectionId = parseInt(id, 10);
  if (isNaN(reflectionId)) {
    return NextResponse.json(
      { success: false, message: "Invalid reflection ID" },
      { status: 400 }
    );
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        success: false,
        message: "Deeper reflections are temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  }

  const rl = await checkFollowUpRateLimit(`followup:${userId}`);
  if (rl && !rl.success) {
    return NextResponse.json(
      {
        success: false,
        message: "You have reached your hourly reflection limit. Take a gentle pause and check back soon.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = followUpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Invalid follow-up message",
        },
        { status: 400 }
      );
    }

    const reflection = await prisma.aiReflection.findUnique({
      where: { id: reflectionId },
      include: {
        entry: {
          select: {
            entryText: true,
            moodBefore: true,
            moodAfter: true,
            emotionNuances: true,
            contextFactors: true,
          },
        },
      },
    });

    if (!reflection) {
      return NextResponse.json(
        { success: false, message: "Reflection not found" },
        { status: 404 }
      );
    }

    if (reflection.userId !== userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 403 }
      );
    }

    const existingTurns = normalizeTurns(reflection.followUpTurns);
    const userTurnCount = existingTurns.filter((t) => t.role === "user").length;

    if (userTurnCount >= MAX_REFLECTION_FOLLOW_UP_TURNS) {
      return NextResponse.json(
        {
          success: false,
          message: "You have completed all 3 deeper reflection turns for this entry.",
        },
        { status: 400 }
      );
    }

    const pref = await prisma.userPreference.findUnique({
      where: { userId },
      select: { preferredLanguage: true },
    });

    const userMessage = parsed.data.message;
    const suggestSupport = containsCrisisCue(userMessage);
    const turnNumber = userTurnCount + 1;

    const assistantText = await generateFollowUpReflection({
      entryText: reflection.entry.entryText,
      initialReflection: reflection.reflectionText,
      history: existingTurns,
      userMessage,
      turnNumber,
      maxTurns: MAX_REFLECTION_FOLLOW_UP_TURNS,
      moodBefore: reflection.entry.moodBefore,
      moodAfter: reflection.entry.moodAfter,
      emotionNuances: reflection.entry.emotionNuances,
      contextFactors: reflection.entry.contextFactors,
      preferredLanguage: pref?.preferredLanguage,
    });

    const now = new Date().toISOString();
    const nextTurns: ReflectionFollowUpTurn[] = [
      ...existingTurns,
      { role: "user", text: userMessage, createdAt: now },
      {
        role: "assistant",
        text: assistantText,
        createdAt: now,
        ...(suggestSupport ? { suggestSupport: true } : {}),
      },
    ];

    await prisma.aiReflection.update({
      where: { id: reflectionId },
      data: {
        followUpTurns: nextTurns as unknown as Prisma.InputJsonValue,
        isRead: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        turns: nextTurns,
        turnsUsed: turnNumber,
        maxTurns: MAX_REFLECTION_FOLLOW_UP_TURNS,
        suggestSupport,
      },
    });
  } catch (error) {
    console.error("POST /api/ai/reflections/[id]/follow-up error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Could not continue this reflection right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
