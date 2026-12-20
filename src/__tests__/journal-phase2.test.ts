import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockPrisma,
  mockRequireAuth,
  mockCheckVoiceRateLimit,
  mockIsGeminiConfigured,
  mockTranscribeAudioWithAi,
} = vi.hoisted(() => ({
  mockPrisma: {
    userPreference: {
      findUnique: vi.fn(),
    },
  },
  mockRequireAuth: vi.fn(),
  mockCheckVoiceRateLimit: vi.fn(),
  mockIsGeminiConfigured: vi.fn(),
  mockTranscribeAudioWithAi: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ default: mockPrisma }));
vi.mock("@/lib/auth-helpers", () => ({ requireAuth: mockRequireAuth }));
vi.mock("@/lib/rate-limit", () => ({ checkVoiceRateLimit: mockCheckVoiceRateLimit }));
vi.mock("@/lib/ai/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/ai/client")>(
    "@/lib/ai/client"
  );
  return {
    ...actual,
    isGeminiConfigured: mockIsGeminiConfigured,
    transcribeAudioWithAi: mockTranscribeAudioWithAi,
  };
});

import { JOURNAL_TEMPLATES, getJournalTemplate } from "@/lib/journal-templates";
import {
  DAILY_CONTEXT_FACTORS,
  EMOTION_NUANCES_BY_MOOD,
  getContextFactorLabel,
  getEmotionNuanceLabel,
} from "@/lib/emotions";
import { MOODS } from "@/types";
import { normalizeAudioMimeType } from "@/lib/ai/client";
import {
  buildPatternAnalysisPrompt,
  buildReflectionPrompt,
} from "@/lib/ai/prompts";
import { POST as TRANSCRIBE } from "@/app/api/ai/transcribe/route";

function expectRes(res: Response | undefined): Response {
  expect(res).toBeDefined();
  return res as Response;
}

describe("journal templates catalog", () => {
  it("provides 5 bilingual templates with zero em dashes", () => {
    expect(JOURNAL_TEMPLATES).toHaveLength(5);
    expect(getJournalTemplate("freeform")?.html.en).toBe("");
    for (const tpl of JOURNAL_TEMPLATES) {
      expect(tpl.name.en.length).toBeGreaterThan(0);
      expect(tpl.name.id.length).toBeGreaterThan(0);
      expect(tpl.summary.en).not.toContain("—");
      expect(tpl.summary.id).not.toContain("—");
      expect(tpl.html.en).not.toContain("—");
      expect(tpl.html.id).not.toContain("—");
      if (tpl.id !== "freeform") {
        expect(tpl.html.en.length).toBeGreaterThan(20);
        expect(tpl.html.id.length).toBeGreaterThan(20);
      }
    }
  });
});

describe("granular emotions & daily context catalog", () => {
  it("maps every Mood to at least 5 nuanced bilingual feelings", () => {
    for (const mood of MOODS) {
      const list = EMOTION_NUANCES_BY_MOOD[mood];
      expect(list.length).toBeGreaterThanOrEqual(5);
      for (const item of list) {
        expect(item.label.en).toBeTruthy();
        expect(item.label.id).toBeTruthy();
      }
    }
    expect(getEmotionNuanceLabel("overwhelmed", "id")).toBe("Kewalahan");
    expect(getEmotionNuanceLabel("unknown_feeling", "en")).toBe("unknown feeling");
  });

  it("provides daily context factor labels in EN and ID", () => {
    expect(DAILY_CONTEXT_FACTORS.length).toBeGreaterThanOrEqual(8);
    expect(getContextFactorLabel("poor_sleep", "en")).toBe("Poor sleep");
    expect(getContextFactorLabel("poor_sleep", "id")).toBe("Kurang tidur");
  });
});

describe("normalizeAudioMimeType", () => {
  it("normalizes valid MIME types and rejects unsafe or non-audio ones", () => {
    expect(normalizeAudioMimeType("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(normalizeAudioMimeType("audio/MP4")).toBe("audio/mp4");
    expect(normalizeAudioMimeType("audio/x-m4a")).toBe("audio/mp4");
    expect(normalizeAudioMimeType("audio/mpeg")).toBe("audio/mpeg");
    expect(normalizeAudioMimeType("video/mp4")).toBeNull();
    expect(normalizeAudioMimeType("text/plain")).toBeNull();
    expect(normalizeAudioMimeType("")).toBeNull();
    expect(normalizeAudioMimeType(null)).toBeNull();
  });
});

describe("POST /api/ai/transcribe", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ user: { id: "9" } });
    mockIsGeminiConfigured.mockReturnValue(true);
    mockCheckVoiceRateLimit.mockResolvedValue({ success: true, remaining: 14 });
    mockPrisma.userPreference.findUnique.mockResolvedValue({ preferredLanguage: "id" });
  });

  it("returns 429 when hourly voice limit is exceeded", async () => {
    mockCheckVoiceRateLimit.mockResolvedValue({ success: false, remaining: 0 });
    const res = expectRes(await TRANSCRIBE(new Request("http://localhost/api/ai/transcribe", { method: "POST" })));
    expect(res.status).toBe(429);
  });

  it("rejects missing audio or unsupported MIME types", async () => {
    const emptyForm = new FormData();
    const resMissing = expectRes(await TRANSCRIBE(
      new Request("http://localhost/api/ai/transcribe", { method: "POST", body: emptyForm })
    ));
    expect(resMissing.status).toBe(400);

    const badForm = new FormData();
    badForm.append("audio", new Blob(["hello"], { type: "text/plain" }), "note.txt");
    const resBad = expectRes(await TRANSCRIBE(
      new Request("http://localhost/api/ai/transcribe", { method: "POST", body: badForm })
    ));
    expect(resBad.status).toBe(400);
  });

  it("rejects oversized audio blobs over 5 MB", async () => {
    const bigForm = new FormData();
    const bigBlob = new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], {
      type: "audio/webm",
    });
    bigForm.append("audio", bigBlob, "note.webm");
    const res = expectRes(await TRANSCRIBE(
      new Request("http://localhost/api/ai/transcribe", { method: "POST", body: bigForm })
    ));
    expect(res.status).toBe(400);
  });

  it("transcribes valid audio and returns cleaned text", async () => {
    mockTranscribeAudioWithAi.mockResolvedValue("Hari ini rasanya lebih ringan setelah jalan sore.");
    const form = new FormData();
    form.append("audio", new Blob(["fake-audio"], { type: "audio/webm;codecs=opus" }), "note.webm");
    form.append("language", "id");

    const res = expectRes(await TRANSCRIBE(
      new Request("http://localhost/api/ai/transcribe", { method: "POST", body: form })
    ));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.text).toBe("Hari ini rasanya lebih ringan setelah jalan sore.");
    expect(mockTranscribeAudioWithAi).toHaveBeenCalledWith(
      expect.objectContaining({
        mimeType: "audio/webm",
        preferredLanguage: "id",
      })
    );
  });
});

describe("AI prompts include emotionNuances and contextFactors", () => {
  it("includes nuances and context in reflection and pattern prompts", () => {
    const reflectionPrompt = buildReflectionPrompt({
      entryText: "Long tiring day at work.",
      moodBefore: "heavy",
      emotionNuances: ["overwhelmed", "drained"],
      contextFactors: ["poor_sleep", "work_study"],
      language: "en",
    });
    expect(reflectionPrompt).toContain("overwhelmed, drained");
    expect(reflectionPrompt).toContain("poor_sleep, work_study");

    const patternPrompt = buildPatternAnalysisPrompt({
      entries: [
        {
          entryDate: "2026-12-20T00:00:00.000Z",
          entryText: "Slept poorly before big meeting.",
          moodBefore: "heavy",
          emotionNuances: ["anxious"],
          contextFactors: ["poor_sleep"],
        },
      ],
      existingInsightTitles: [],
      language: "en",
    });
    expect(patternPrompt).toContain("nuances=[anxious]");
    expect(patternPrompt).toContain("context=[poor_sleep]");
  });
});
