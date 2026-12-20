import { describe, expect, it } from "vitest";
import {
  BREATHING_PATTERNS,
  CRISIS_HELPLINES,
  GROUNDING_STEPS,
} from "@/lib/crisis-resources";
import { safetyPlanSchema } from "@/lib/validators/preferences";

describe("crisis resources catalog", () => {
  it("includes both Indonesia and global helplines with bilingual copy", () => {
    const idLines = CRISIS_HELPLINES.filter((h) => h.region === "id");
    const globalLines = CRISIS_HELPLINES.filter((h) => h.region === "global");

    expect(idLines.length).toBeGreaterThanOrEqual(3);
    expect(globalLines.length).toBeGreaterThanOrEqual(2);
    expect(idLines.some((h) => h.phone === "119")).toBe(true);
    expect(globalLines.some((h) => h.phone === "988")).toBe(true);

    for (const line of CRISIS_HELPLINES) {
      expect(line.name.trim().length).toBeGreaterThan(0);
      expect(line.description.en.trim().length).toBeGreaterThan(0);
      expect(line.description.id.trim().length).toBeGreaterThan(0);
      expect(line.phone || line.url).toBeTruthy();
      expect(line.description.en).not.toContain("—");
      expect(line.description.id).not.toContain("—");
    }
  });

  it("defines 5-4-3-2-1 grounding steps in descending order", () => {
    expect(GROUNDING_STEPS.map((s) => s.count)).toEqual([5, 4, 3, 2, 1]);
    for (const step of GROUNDING_STEPS) {
      expect(step.sense.en).toBeTruthy();
      expect(step.sense.id).toBeTruthy();
      expect(step.prompt.en).toBeTruthy();
      expect(step.prompt.id).toBeTruthy();
    }
  });

  it("has breathing patterns whose phase durations match cycleSeconds", () => {
    for (const pattern of Object.values(BREATHING_PATTERNS)) {
      const total = pattern.phases.reduce((sum, phase) => sum + phase.seconds, 0);
      expect(total).toBe(pattern.cycleSeconds);
    }
  });
});

describe("safetyPlanSchema validation", () => {
  it("accepts a valid personal safety plan", () => {
    const parsed = safetyPlanSchema.safeParse({
      warningSigns: ["Trouble sleeping", "Withdrawing from friends"],
      calmingActions: ["Take a short walk", "Drink warm tea"],
      trustedContacts: [
        { name: "Rani", relation: "Sister", phone: "+628123456789" },
      ],
      reasonsToStayGrounded: ["This feeling passes"],
    });
    expect(parsed.success).toBe(true);
  });

  it("enforces max list and contact bounds", () => {
    const tooManyWarnings = safetyPlanSchema.safeParse({
      warningSigns: Array.from({ length: 9 }, (_, i) => `Sign ${i}`),
    });
    expect(tooManyWarnings.success).toBe(false);

    const tooManyContacts = safetyPlanSchema.safeParse({
      trustedContacts: Array.from({ length: 6 }, (_, i) => ({
        name: `Person ${i}`,
        relation: "Friend",
        phone: "12345",
      })),
    });
    expect(tooManyContacts.success).toBe(false);

    const blankContactPhone = safetyPlanSchema.safeParse({
      trustedContacts: [{ name: "Alex", relation: "Friend", phone: "   " }],
    });
    expect(blankContactPhone.success).toBe(false);
  });
});
