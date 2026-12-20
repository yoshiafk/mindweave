import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import {
  isGeminiConfigured,
  normalizeAudioMimeType,
  transcribeAudioWithAi,
} from "@/lib/ai/client";
import { checkVoiceRateLimit } from "@/lib/rate-limit";

const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB (~3 min webm/mp4)

export async function POST(req: Request) {
  const authResult = await requireAuth([PERMISSIONS.WRITE_ENTRY]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        success: false,
        message: "Voice journaling is temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  }

  const rl = await checkVoiceRateLimit(`voice:${userId}`);
  if (rl && !rl.success) {
    return NextResponse.json(
      {
        success: false,
        message: "You have reached your hourly voice note limit. Please try again soon.",
      },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const langField = formData.get("language");

    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json(
        { success: false, message: "No audio recording was provided." },
        { status: 400 }
      );
    }

    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "Recording is too large. Please keep voice notes under 3 minutes (5 MB).",
        },
        { status: 400 }
      );
    }

    const mimeType = normalizeAudioMimeType(audio.type);
    if (!mimeType) {
      return NextResponse.json(
        { success: false, message: "Unsupported audio format." },
        { status: 400 }
      );
    }

    let preferredLanguage: string | null =
      typeof langField === "string" && ["auto", "en", "id"].includes(langField)
        ? langField
        : null;

    if (!preferredLanguage) {
      const pref = await prisma.userPreference.findUnique({
        where: { userId },
        select: { preferredLanguage: true },
      });
      preferredLanguage = pref?.preferredLanguage ?? "auto";
    }

    const arrayBuffer = await audio.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const text = await transcribeAudioWithAi({
      base64Audio,
      mimeType,
      preferredLanguage,
    });

    if (!text) {
      return NextResponse.json(
        {
          success: false,
          message: "No clear speech was detected. Try recording a little closer to your microphone.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { text },
    });
  } catch (error) {
    console.error("POST /api/ai/transcribe error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Could not transcribe that recording right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
