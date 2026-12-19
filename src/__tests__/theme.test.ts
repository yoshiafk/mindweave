import { describe, expect, it } from "vitest";
import { THEME_PALETTE } from "@/config/theme";

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const [lighter, darker] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

describe("THEME_PALETTE WCAG AA contrast compliance", () => {
  it("meets AA (>= 4.5:1) for critical Light mode pairings", () => {
    const l = THEME_PALETTE.light;
    const pairs: [string, string, string][] = [
      ["ink on canvas", l.ink, l.canvas],
      ["ink on card", l.ink, l.card],
      ["muted on canvas", l.muted, l.canvas],
      ["muted on card", l.muted, l.card],
      ["brand on canvas", l.brand, l.canvas],
      ["brandForeground on brand", l.brandForeground, l.brand],
      ["warm on canvas", l.warm, l.canvas],
      ["warmForeground on warm", l.warmForeground, l.warm],
      ["destructiveForeground on destructive", l.destructiveForeground, l.destructive],
    ];

    for (const [label, fg, bg] of pairs) {
      expect(contrastRatio(fg, bg), `${label} (${fg} / ${bg})`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("meets AA (>= 4.5:1) for critical Dark mode (Night Moss) pairings", () => {
    const d = THEME_PALETTE.dark;
    const pairs: [string, string, string][] = [
      ["ink on canvas", d.ink, d.canvas],
      ["ink on card", d.ink, d.card],
      ["muted on canvas", d.muted, d.canvas],
      ["muted on card", d.muted, d.card],
      ["brand on card", d.brand, d.card],
      ["brandForeground on brand", d.brandForeground, d.brand],
      ["warm on card", d.warm, d.card],
      ["warmForeground on warm", d.warmForeground, d.warm],
      ["destructiveForeground on destructive", d.destructiveForeground, d.destructive],
    ];

    for (const [label, fg, bg] of pairs) {
      expect(contrastRatio(fg, bg), `${label} (${fg} / ${bg})`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("defines all five harmonized mood tokens", () => {
    expect(Object.keys(THEME_PALETTE.mood)).toEqual([
      "heavy",
      "sad",
      "okay",
      "good",
      "great",
    ]);
  });
});
