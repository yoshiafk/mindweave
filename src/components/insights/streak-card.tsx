"use client";

import React from "react";
import { Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { RecentRhythmDay } from "@/lib/streaks";
import { cn } from "@/lib/utils";

interface StreakCardProps {
  current: number;
  longest: number;
  recentDays?: RecentRhythmDay[];
}

export function StreakCard({ current, longest, recentDays }: StreakCardProps) {
  const message =
    current >= 30
      ? "A whole month of showing up for yourself."
      : current >= 7
      ? "A steady rhythm is taking root. Keep going gently."
      : current >= 1
      ? "Every honest moment on the page counts."
      : "Whenever you're ready, today is a gentle place to begin.";

  return (
    <Card className="rounded-2xl border-border bg-gradient-to-br from-[#4A5B7C]/[0.06] to-[#B8A9C9]/[0.12] p-5 flex flex-col gap-4">
      <div className="flex flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Flame aria-hidden="true" className="w-3.5 h-3.5 text-[#94602B] dark:text-[#E2B887]" />
            Writing Rhythm
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4] tabular-nums">
              {current}
            </span>
            <span className="text-sm text-muted-foreground">
              {current === 1 ? "day" : "days"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{message}</p>
        </div>

        <div className="flex flex-col items-end justify-center gap-0.5 rounded-xl bg-background/60 dark:bg-white/[0.04] border border-border/70 px-3 py-2 shrink-0">
          <span className="text-sm font-semibold font-serif text-foreground tabular-nums leading-tight">
            {longest} {longest === 1 ? "day" : "days"}
          </span>
          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
            Longest stretch
          </span>
        </div>
      </div>

      {recentDays && recentDays.length > 0 && (
        <div
          aria-label="Past 7 days writing rhythm"
          className="grid grid-cols-7 gap-1.5 pt-3 border-t border-border/50"
        >
          {recentDays.map((day) => (
            <div
              key={day.date}
              className="flex flex-col items-center gap-1.5"
              aria-label={`${day.label}: ${day.hasEntry ? "written" : "no entry"}${day.isToday ? " (today)" : ""}`}
            >
              <span
                className={cn(
                  "w-3 h-3 rounded-full transition-colors",
                  day.hasEntry
                    ? "bg-[#4A5B7C] dark:bg-[#8FA1C4]"
                    : "bg-muted/70 border border-border",
                  day.isToday && "ring-2 ring-[#4A5B7C]/35 dark:ring-[#8FA1C4]/45 ring-offset-2 ring-offset-transparent"
                )}
              />
              <span
                className={cn(
                  "text-[10px] leading-none",
                  day.isToday
                    ? "font-semibold text-[#3E4F6E] dark:text-[#8FA1C4]"
                    : "text-muted-foreground"
                )}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
