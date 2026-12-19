"use client";

import React, { useId, useRef, useState } from "react";
import { MOOD_CONFIG, type Mood } from "@/types";
import { cn } from "@/lib/utils";

interface StorySample {
  id: "third_person" | "letter" | "chapter";
  label: string;
  tier: string;
  title: string;
  paragraphs: string[];
  themes: string[];
  journey: { day: string; mood: Mood }[];
}

const SAMPLES: StorySample[] = [
  {
    id: "third_person",
    label: "Third Person",
    tier: "Free and Premium",
    title: "The Week of Small, Quiet Walks",
    paragraphs: [
      "Monday arrived heavy, carrying the weight of conversations left unfinished. Yet even on the hardest evening, they laced up their shoes and walked ten minutes past the streetlights.",
      "It did not erase the ache. By Friday, writing down one small boundary felt less like closing a door and more like making room to breathe.",
    ],
    themes: ["Quiet pacing", "Honest boundaries"],
    journey: [
      { day: "Mon", mood: "heavy" },
      { day: "Tue", mood: "sad" },
      { day: "Wed", mood: "okay" },
      { day: "Thu", mood: "okay" },
      { day: "Fri", mood: "good" },
    ],
  },
  {
    id: "letter",
    label: "Letter to Yourself",
    tier: "Premium",
    title: "Dear You, On Carrying Quiet Weight",
    paragraphs: [
      "Dear you, you spent Monday holding together more than anyone noticed, and you still made space to check in with yourself honestly.",
      "When you stepped outside on Wednesday without trying to fix everything, that was care in action. Keep letting small walks be enough for tonight.",
    ],
    themes: ["Self-compassion", "Evening pauses"],
    journey: [
      { day: "Mon", mood: "heavy" },
      { day: "Tue", mood: "sad" },
      { day: "Wed", mood: "okay" },
      { day: "Thu", mood: "okay" },
      { day: "Fri", mood: "good" },
    ],
  },
  {
    id: "chapter",
    label: "Chapter Format",
    tier: "Premium",
    title: "Chapter Four: Ten Minutes Past the Streetlights",
    paragraphs: [
      "The week opened in low light, with unfinished sentences trailing behind the workday. Instead of forcing a brighter mood, the writer turned toward the cool air at the end of the block.",
      "By the fifth night, the notebook held something quieter than answers: a steady record of staying present when the days felt slow.",
    ],
    themes: ["Steadiness", "Night walks"],
    journey: [
      { day: "Mon", mood: "heavy" },
      { day: "Tue", mood: "sad" },
      { day: "Wed", mood: "okay" },
      { day: "Thu", mood: "okay" },
      { day: "Fri", mood: "good" },
    ],
  },
];

export function StoryStylePreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = SAMPLES[activeIndex];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % SAMPLES.length;
    if (e.key === "ArrowLeft") nextIdx = (idx - 1 + SAMPLES.length) % SAMPLES.length;
    if (e.key === "Home") nextIdx = 0;
    if (e.key === "End") nextIdx = SAMPLES.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div
        role="tablist"
        aria-label="Weekly story narrative styles"
        className="flex flex-wrap gap-2"
      >
        {SAMPLES.map((sample, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={sample.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${sample.id}`}
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${sample.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                "min-h-11 px-4 rounded-xl text-xs sm:text-sm border transition-colors",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary font-semibold"
                  : "bg-card text-foreground/85 border-border hover:bg-muted font-medium"
              )}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      <figure
        role="tabpanel"
        id={`${baseId}-panel-${active.id}`}
        aria-labelledby={`${baseId}-tab-${active.id}`}
        className="rounded-2xl p-6 sm:p-8 text-white bg-gradient-to-br from-[#233E33] via-[#2E5244] to-[#3B6454] dark:from-[#1B3028] dark:via-[#233E33] dark:to-[#2D4D40] border border-brand-border shadow-sm flex flex-col gap-5 animate-fade-in"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-white/90 font-medium">
          <span>{active.label}</span>
          <span>{active.tier}</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold font-serif leading-snug text-white">
          {active.title}
        </h3>

        <div className="flex flex-col gap-3 font-serif text-sm sm:text-base leading-relaxed text-white/95">
          {active.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {active.themes.map((theme) => (
            <span
              key={theme}
              className="text-xs px-3 py-1 rounded-lg bg-white/15 border border-white/25 text-white"
            >
              {theme}
            </span>
          ))}
        </div>

        <figcaption className="pt-4 border-t border-white/20 flex flex-col gap-2.5">
          <span className="text-[11px] text-white/90">
            Emotional arc woven from the same week of entries
          </span>
          <div className="grid grid-cols-5 gap-2">
            {active.journey.map((step) => (
              <div key={step.day} className="flex flex-col gap-1">
                <div
                  className="h-2.5 rounded-full border border-white/30"
                  style={{ backgroundColor: MOOD_CONFIG[step.mood].cssVar }}
                  aria-hidden="true"
                />
                <span className="text-[11px] text-white/90">
                  {step.day}: {MOOD_CONFIG[step.mood].label}
                </span>
              </div>
            ))}
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
