"use client";

import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOODS, MOOD_CONFIG, MOOD_LABELS_ID, type Mood } from "@/types";
import { MoodIllustration } from "@/components/shared/mood-illustration";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface MoodSelectorProps {
  value: Mood | null;
  onChange: (mood: Mood) => void;
  label?: string;
  language?: "en" | "id";
}

export function MoodSelector({ value, onChange, label, language = "en" }: MoodSelectorProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredMood, setHoveredMood] = useState<Mood | null>(null);
  const instanceId = useId();

  return (
    <div className="flex flex-col items-center gap-3 w-full py-2">
      {label && (
        <span className="text-xs font-medium text-muted-foreground font-sans tracking-wide">
          {label}
        </span>
      )}

      <div
        role="radiogroup"
        aria-label={label || (language === "id" ? "Pilih perasaan" : "Select mood")}
        className="flex items-center justify-between w-full max-w-md px-3 sm:px-5 py-3.5 bg-surface-sunken rounded-2xl border border-border/70"
      >
        {MOODS.map((mood) => {
          const config = MOOD_CONFIG[mood];
          const isSelected = value === mood;
          const isHovered = hoveredMood === mood;
          const hasSelection = value !== null;

          return (
            <motion.button
              key={mood}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                triggerHaptic("selection");
                onChange(mood);
              }}
              onMouseEnter={() => setHoveredMood(mood)}
              onMouseLeave={() =>
                setHoveredMood((current) => (current === mood ? null : current))
              }
              onFocus={() => setHoveredMood(mood)}
              onBlur={() =>
                setHoveredMood((current) => (current === mood ? null : current))
              }
              className="flex flex-col items-center justify-center gap-1.5 min-h-11 min-w-11 px-2 py-1.5 rounded-xl relative overflow-visible focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
            >
              {isSelected && (
                <motion.span
                  layoutId={`activeMoodPlate-${instanceId}`}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-card/90 dark:bg-white/[0.07] border border-border/80 shadow-xs"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 360, damping: 28 }
                  }
                />
              )}

              <div
                className={cn(
                  "transition-all duration-200 relative z-10 select-none overflow-visible",
                  hasSelection && !isSelected && !isHovered
                    ? "opacity-55 scale-95"
                    : "opacity-100 scale-100"
                )}
              >
                <MoodIllustration
                  mood={mood}
                  size="lg"
                  selected={isSelected}
                  hovered={isHovered}
                  animated
                />
              </div>

              <span
                className={cn(
                  "text-[11px] font-sans tracking-wide transition-colors duration-200 relative z-10 select-none leading-none",
                  isSelected
                    ? "text-brand font-semibold"
                    : "text-foreground/75 font-medium"
                )}
              >
                {language === "id" ? MOOD_LABELS_ID[mood] : config.label}
              </span>

              {isSelected && (
                <motion.span
                  layoutId={`activeMoodBar-${instanceId}`}
                  aria-hidden="true"
                  className="w-5 h-0.5 rounded-full absolute -bottom-1 z-10"
                  style={{ backgroundColor: config.cssVar }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 320, damping: 24 }
                  }
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
