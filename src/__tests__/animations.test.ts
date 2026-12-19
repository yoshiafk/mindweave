import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MOODS } from "@/types";
import type { IllustrationName } from "@/components/marketing/themed-illustration";

let mockReducedMotion = false;

vi.mock("framer-motion", async () => {
  const actual = await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    useReducedMotion: () => mockReducedMotion,
    useInView: () => true,
  };
});

import { ThemedIllustration } from "@/components/marketing/themed-illustration";
import { MoodIllustration } from "@/components/shared/mood-illustration";

const ILLUSTRATIONS: IllustrationName[] = [
  "hero-reading",
  "story-reading",
  "patterns-strolling",
  "privacy-meditating",
];

describe("Homepage Animated Illustrations", () => {
  beforeEach(() => {
    mockReducedMotion = false;
  });

  it("renders all 4 animated scenes with light/dark SVGs, explicit dimensions, and accessible alt text", () => {
    for (const name of ILLUSTRATIONS) {
      const alt = `Illustration of ${name}`;
      const html = renderToStaticMarkup(
        React.createElement(ThemedIllustration, {
          name,
          alt,
          priority: name === "hero-reading",
        })
      );

      expect(html).toContain(`/illustrations/${name}-light.svg`);
      expect(html).toContain(`/illustrations/${name}-dark.svg`);
      expect(html).toContain('width="1024"');
      expect(html).toContain('height="768"');
      expect(html).toContain('aspect-[4/3]');
      expect(html).toContain(`alt="${alt}"`);
      expect(html).toContain('viewBox="0 0 1024 768"');
      // Secondary clipped layers must never duplicate the non-empty alt text
      const altMatches = html.match(new RegExp(`alt="${alt}"`, "g")) ?? [];
      expect(altMatches).toHaveLength(2); // 1 light + 1 dark primary img only
    }
  });

  it("marks decorative illustrations aria-hidden when alt is empty", () => {
    const html = renderToStaticMarkup(
      React.createElement(ThemedIllustration, {
        name: "story-reading",
        alt: "",
      })
    );
    expect(html).toContain('aria-hidden="true"');
  });

  it("falls back cleanly to static images without motion overlays when animated=false", () => {
    const html = renderToStaticMarkup(
      React.createElement(ThemedIllustration, {
        name: "hero-reading",
        alt: "Static hero",
        animated: false,
      })
    );
    expect(html).toContain("/illustrations/hero-reading-light.svg");
    expect(html).toContain("/illustrations/hero-reading-dark.svg");
    expect(html).not.toContain('viewBox="0 0 1024 768"');
  });

  it("falls back cleanly to static images when prefers-reduced-motion is enabled", () => {
    mockReducedMotion = true;
    const html = renderToStaticMarkup(
      React.createElement(ThemedIllustration, {
        name: "privacy-meditating",
        alt: "Meditating",
      })
    );
    expect(html).toContain("/illustrations/privacy-meditating-light.svg");
    expect(html).toContain("/illustrations/privacy-meditating-dark.svg");
    expect(html).not.toContain('viewBox="0 0 1024 768"');
  });
});

describe("MoodIllustration Animations", () => {
  beforeEach(() => {
    mockReducedMotion = false;
  });

  it("renders all 5 moods statically when animated=false", () => {
    for (const mood of MOODS) {
      const html = renderToStaticMarkup(
        React.createElement(MoodIllustration, {
          mood,
          size: "sm",
          animated: false,
        })
      );
      expect(html).toContain('viewBox="0 0 48 48"');
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("overflow-visible");
    }
  });

  it("renders all 5 moods cleanly across idle, hovered, and selected states", () => {
    const states: Array<{ selected: boolean; hovered: boolean }> = [
      { selected: false, hovered: false },
      { selected: false, hovered: true },
      { selected: true, hovered: false },
    ];

    for (const mood of MOODS) {
      for (const s of states) {
        const html = renderToStaticMarkup(
          React.createElement(MoodIllustration, {
            mood,
            size: "lg",
            animated: true,
            selected: s.selected,
            hovered: s.hovered,
          })
        );
        expect(html).toContain('viewBox="0 0 48 48"');
        expect(html).toContain('aria-hidden="true"');
        expect(html).toContain("overflow-visible");
      }
    }
  });

  it("falls back to static SVG when prefers-reduced-motion is enabled", () => {
    mockReducedMotion = true;
    const html = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "great",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    expect(html).not.toContain("overflow-visible");
  });

  it("renders extra expressive cues for active moods", () => {
    const heavySelected = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "heavy",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    // Exhale sigh puff path
    expect(heavySelected).toContain("M36.8 31.2");

    const sadSelected = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "sad",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    // Misty raindrop cue
    expect(sadSelected).toContain("M40.5 13");

    const okaySelected = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "okay",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    // Calm breath ring
    expect(okaySelected).toContain('r="17.5"');

    const goodSelected = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "good",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    // Sun-ray ticks
    expect(goodSelected).toContain("M24 3.8 L24 0.8");

    const greatSelected = renderToStaticMarkup(
      React.createElement(MoodIllustration, {
        mood: "great",
        size: "lg",
        animated: true,
        selected: true,
      })
    );
    // 4 outer sparkle transforms
    expect(greatSelected).toContain("translate(6.5, 10)");
    expect(greatSelected).toContain("translate(41.5, 9.5)");
    expect(greatSelected).toContain("translate(42, 34)");
    expect(greatSelected).toContain("translate(6, 33)");
  });
});
