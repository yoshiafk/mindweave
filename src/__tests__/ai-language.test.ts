import { describe, expect, it } from "vitest";
import {
  STATIC_PROMPTS_EN,
  STATIC_PROMPTS_ID,
  buildLanguageInstruction,
  detectJournalLanguage,
  resolveAiLanguage,
} from "@/lib/ai/language";
import {
  buildMonthlyReportPrompt,
  buildPatternAnalysisPrompt,
  buildReflectionPrompt,
  buildWeeklyStoryPrompt,
  buildWritingPromptContext,
} from "@/lib/ai/prompts";

describe("AI language detection & resolution", () => {
  it("detects colloquial and formal Bahasa Indonesia entries", () => {
    expect(
      detectJournalLanguage(["Hari ini capek banget, tapi aku berhasil tenang"])
    ).toBe("id");
    expect(
      detectJournalLanguage(["Saya merasa cemas tetapi bersyukur masih bisa istirahat"])
    ).toBe("id");
    expect(
      detectJournalLanguage(["<p>Rasanya berat sekali hari ini, pengen pelan-pelan saja</p>"])
    ).toBe("id");
  });

  it("defaults to English for English or empty entries", () => {
    expect(
      detectJournalLanguage(["Today was a quiet afternoon with a cup of tea and a short walk"])
    ).toBe("en");
    expect(detectJournalLanguage([])).toBe("en");
    expect(detectJournalLanguage(["   "])).toBe("en");
  });

  it("respects explicit user preferences before auto-detection", () => {
    expect(resolveAiLanguage("id", ["Today I felt calm"])).toBe("id");
    expect(resolveAiLanguage("en", ["Hari ini capek banget tapi aku tenang"])).toBe("en");
    expect(resolveAiLanguage("auto", ["Hari ini capek banget tapi aku tenang"])).toBe("id");
    expect(resolveAiLanguage(undefined, ["Today I felt calm"])).toBe("en");
  });

  it("builds warm Indonesian instructions preserving JSON enum rules and no em dashes", () => {
    const idInstr = buildLanguageInstruction("id");
    expect(idInstr).toContain("Bahasa Indonesia");
    expect(idInstr).toContain("kamu");
    expect(idInstr).toContain("heavy|sad|okay|good|great");
    expect(idInstr).toContain("trigger|coping_mechanism|mood_correlation|writing_pattern");
    expect(idInstr).not.toContain("—");

    for (const p of [...STATIC_PROMPTS_EN, ...STATIC_PROMPTS_ID]) {
      expect(p).not.toContain("—");
    }
  });
});

describe("Bahasa Indonesia prompt builders", () => {
  const sampleEntries = [
    {
      entryDate: "2026-12-18",
      entryText: "<p>Hari ini terasa berat sekali di kantor, tapi aku sempat jalan santai malam.</p>",
      moodBefore: "heavy",
      moodAfter: "okay",
      tags: ["anxiety", "walking"],
    },
    {
      entryDate: "2026-12-19",
      entryText: "<p>Aku mulai belajar bilang tidak untuk hal yang menguras tenaga.</p>",
      moodBefore: "okay",
      moodAfter: "good",
      tags: ["growth"],
    },
  ];

  it("injects Indonesian style instructions into weekly story prompts", () => {
    const letter = buildWeeklyStoryPrompt({
      entries: sampleEntries,
      narrativeStyle: "letter",
      userName: "Rani",
      language: "id",
    });
    expect(letter).toContain("Untuk <Nama>");
    expect(letter).toContain("Bahasa Indonesia");
    expect(letter).not.toContain("—");

    const chapter = buildWeeklyStoryPrompt({
      entries: sampleEntries,
      narrativeStyle: "chapter",
      userName: "Rani",
      language: "id",
    });
    expect(chapter).toContain("Bab: ...");
    expect(chapter).toContain("Bahasa Indonesia");
  });

  it("injects Indonesian instructions into reflections, patterns, prompts, and monthly reports", () => {
    const reflection = buildReflectionPrompt({
      entryText: sampleEntries[0].entryText,
      moodBefore: "heavy",
      moodAfter: "okay",
      language: "id",
    });
    expect(reflection).toContain("Bahasa Indonesia");
    expect(reflection).not.toContain("—");

    const patterns = buildPatternAnalysisPrompt({
      entries: sampleEntries,
      existingInsightTitles: [],
      language: "id",
    });
    expect(patterns).toContain("Bahasa Indonesia");
    expect(patterns).not.toContain("—");

    const writingPrompt = buildWritingPromptContext({
      recentTags: ["anxiety"],
      recentMoods: ["heavy"],
      journeyReason: "anxiety",
      timeOfDay: "evening",
      language: "id",
    });
    expect(writingPrompt).toContain("Bahasa Indonesia");
    expect(writingPrompt).not.toContain("—");

    const monthly = buildMonthlyReportPrompt({
      entries: sampleEntries,
      storyTitles: ["Minggu Belajar Tenang"],
      insightTitles: [],
      month: "2026-12",
      language: "id",
    });
    expect(monthly).toContain("Bahasa Indonesia");
    expect(monthly).not.toContain("—");
  });
});
