"use client";

import React from "react";
import { motion } from "framer-motion";
import { MOOD_CONFIG, type EmotionalJourneyPoint, type Mood } from "@/types";

interface EmotionalJourneyProps {
  points?: EmotionalJourneyPoint[] | null;
}

const DEFAULT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function EmotionalJourney({ points }: EmotionalJourneyProps) {
  const normalized = DEFAULT_DAYS.map((day, index) => {
    const match = points?.find((p) =>
      p.day.toLowerCase().startsWith(day.toLowerCase())
    ) ?? points?.[index];
    return {
      day,
      mood: match?.mood as Mood | undefined,
    };
  });

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Week&apos;s Mood Arc
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {normalized.map((item, idx) => {
          const config = item.mood ? MOOD_CONFIG[item.mood] : null;
          return (
            <div key={item.day} className="flex flex-col items-center gap-1.5">
              <motion.div
                initial={{ scaleX: 0, opacity: 0.4 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: idx * 0.06, duration: 0.35, ease: "easeOut" }}
                className="w-full h-3 rounded-full border border-border/40"
                style={{
                  backgroundColor: config ? config.cssVar : "var(--muted)",
                  opacity: config ? 1 : 0.45,
                }}
                title={config ? `${item.day}: ${config.label}` : `${item.day}: No entry`}
              />
              <span className="text-[10px] text-muted-foreground font-medium">
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
