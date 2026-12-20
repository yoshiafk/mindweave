import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  mockPrisma,
  mockRequireAuth,
  mockCheckFollowUpRateLimit,
  mockIsGeminiConfigured,
  mockGenerateFollowUpReflection,
} = vi.hoisted(() => ({
  mockPrisma: {
    aiReflection: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    userPreference: {
      findUnique: vi.fn(),
    },
  },
  mockRequireAuth: vi.fn(),
  mockCheckFollowUpRateLimit: vi.fn(),
  mockIsGeminiConfigured: vi.fn(),
  mockGenerateFollowUpReflection: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ default: mockPrisma }));
vi.mock("@/lib/auth-helpers", () => ({ requireAuth: mockRequireAuth }));
vi.mock("@/lib/rate-limit", () => ({
  checkFollowUpRateLimit: mockCheckFollowUpRateLimit,
}));
vi.mock("@/lib/ai/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/ai/client")>(
    "@/lib/ai/client"
  );
  return {
    ...actual,
    isGeminiConfigured: mockIsGeminiConfigured,
  };
});
vi.mock("@/lib/ai/reflection-generator", () => ({
  generateFollowUpReflection: mockGenerateFollowUpReflection,
}));

import { containsCrisisCue } from "@/lib/crisis-resources";
import { buildFollowUpReflectionPrompt } from "@/lib/ai/prompts";
import { POST } from "@/app/api/ai/reflections/[id]/follow-up/route";

function expectRes(res: Response | undefined): Response {
  expect(res).toBeDefined();
  return res as Response;
}

describe("containsCrisisCue", () => {
  it("detects explicit English and Bahasa Indonesia crisis phrases", () => {
    expect(containsCrisisCue("Sometimes I want to die")).toBe(true);
    expect(containsCrisisCue("I feel suicidal tonight")).toBe(true);
    expect(containsCrisisCue("I keep thinking about self-harm")).toBe(true);
    expect(containsCrisisCue("Aku rasa ingin mengakhiri hidup")).toBe(true);
    expect(containsCrisisCue("Pikiran bunuh diri datang lagi")).toBe(true);
    expect(containsCrisisCue("Aku gak mau hidup lagi")).toBe(true);
  });

  it("does not trigger on ordinary heavy journaling", () => {
    expect(containsCrisisCue("Work was exhausting and I cried today.")).toBe(false);
    expect(containsCrisisCue("Hari ini capek banget di kantor dan sedih.")).toBe(false);
    expect(containsCrisisCue("I feel overwhelmed by expectations.")).toBe(false);
    expect(containsCrisisCue("")).toBe(false);
  });
});

describe("buildFollowUpReflectionPrompt", () => {
  it("asks at most one question before the final turn and closes gently on turn 3", () => {
    const turn1 = buildFollowUpReflectionPrompt({
      entryText: "Felt overlooked in the team meeting.",
      initialReflection: "That stung. You care deeply about your work.",
      history: [],
      userMessage: "I wish they had listened.",
      turnNumber: 1,
      maxTurns: 3,
      emotionNuances: ["hurt", "drained"],
      contextFactors: ["work_study"],
      language: "en",
    });
    expect(turn1).toContain("at most ONE gentle, open-ended Socratic question");
    expect(turn1).toContain("hurt, drained");
    expect(turn1).toContain("work_study");

    const turn3 = buildFollowUpReflectionPrompt({
      entryText: "Felt overlooked in the team meeting.",
      initialReflection: "That stung.",
      history: [
        { role: "user", text: "Turn 1", createdAt: "2026-12-20T00:00:00Z" },
        { role: "assistant", text: "Reply 1", createdAt: "2026-12-20T00:00:00Z" },
      ],
      userMessage: "I will take tonight to rest.",
      turnNumber: 3,
      maxTurns: 3,
      language: "en",
    });
    expect(turn3).toContain("Do NOT ask another question");
    expect(turn3).toContain("Writer: Turn 1");
  });
});

describe("POST /api/ai/reflections/[id]/follow-up", () => {
  const baseReflection = {
    id: 12,
    userId: 5,
    reflectionText: "That sounds genuinely tiring to hold.",
    followUpTurns: [],
    entry: {
      entryText: "Heavy week overall.",
      moodBefore: "heavy",
      moodAfter: "sad",
      emotionNuances: ["overwhelmed"],
      contextFactors: ["poor_sleep"],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({ user: { id: "5" } });
    mockIsGeminiConfigured.mockReturnValue(true);
    mockCheckFollowUpRateLimit.mockResolvedValue({ success: true, remaining: 29 });
    mockPrisma.aiReflection.findUnique.mockResolvedValue(baseReflection);
    mockPrisma.userPreference.findUnique.mockResolvedValue({ preferredLanguage: "en" });
    mockPrisma.aiReflection.update.mockResolvedValue({});
    mockGenerateFollowUpReflection.mockResolvedValue(
      "It makes sense that still echoes. What feels kindest right now?"
    );
  });

  function callRoute(id: string, body: Record<string, unknown>) {
    const req = new NextRequest(
      `http://localhost/api/ai/reflections/${id}/follow-up`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );
    return POST(req, { params: Promise.resolve({ id }) });
  }

  it("returns 403 when reflection belongs to another user", async () => {
    mockPrisma.aiReflection.findUnique.mockResolvedValue({
      ...baseReflection,
      userId: 99,
    });
    const res = expectRes(await callRoute("12", { message: "Thinking more about it." }));
    expect(res.status).toBe(403);
  });

  it("returns 429 when rate limited", async () => {
    mockCheckFollowUpRateLimit.mockResolvedValue({ success: false, remaining: 0 });
    const res = expectRes(await callRoute("12", { message: "Thinking more about it." }));
    expect(res.status).toBe(429);
  });

  it("persists turn 1 and returns updated thread metadata", async () => {
    const res = expectRes(
      await callRoute("12", { message: "I realized I was holding back tears." })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.turnsUsed).toBe(1);
    expect(json.data.maxTurns).toBe(3);
    expect(json.data.suggestSupport).toBe(false);
    expect(json.data.turns).toHaveLength(2);
    expect(mockPrisma.aiReflection.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 12 },
        data: expect.objectContaining({ isRead: true }),
      })
    );
  });

  it("flags suggestSupport when user message contains a crisis cue", async () => {
    const res = expectRes(
      await callRoute("12", { message: "I feel like I want to die tonight." })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.suggestSupport).toBe(true);
    expect(json.data.turns[1].suggestSupport).toBe(true);
  });

  it("enforces the 3-turn cap", async () => {
    mockPrisma.aiReflection.findUnique.mockResolvedValue({
      ...baseReflection,
      followUpTurns: [
        { role: "user", text: "One", createdAt: "2026-12-20T00:00:00Z" },
        { role: "assistant", text: "Reply 1", createdAt: "2026-12-20T00:00:00Z" },
        { role: "user", text: "Two", createdAt: "2026-12-20T00:01:00Z" },
        { role: "assistant", text: "Reply 2", createdAt: "2026-12-20T00:01:00Z" },
        { role: "user", text: "Three", createdAt: "2026-12-20T00:02:00Z" },
        { role: "assistant", text: "Reply 3", createdAt: "2026-12-20T00:02:00Z" },
      ],
    });
    const res = expectRes(await callRoute("12", { message: "One more thought." }));
    expect(res.status).toBe(400);
  });
});
