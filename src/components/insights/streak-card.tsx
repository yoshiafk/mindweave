"use client";

import React from "react";
import { Flame } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StreakCardProps {
  current: number;
  longest: number;
}

export function StreakCard({ current, longest }: StreakCardProps) {
  const message =
    current >= 30
      ? "A whole month of showing up for yourself."
      : current >= 7
      ? "A steady rhythm is taking root. Keep going gently."
      : current >= 1
      ? "Every honest moment on the page counts."
      : "Whenever you're ready, today is a gentle place to begin.";

  return (
    <Card className="rounded-2xl border-border bg-gradient-to-br from-[#4A5B7C]/[0.06] to-[#B8A9C9]/[0.12] p-5 flex items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Flame aria-hidden="true" className="w-3.5 h-3.5 text-[#94602B] dark:text-[#E2B887]" />
          Writing Rhythm
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            {current}
          </span>
          <span className="text-sm text-muted-foreground">
            {current === 1 ? "day" : "days"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{message}</p>
      </div>

      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <span className="text-[11px] font-semibold text-foreground">{longest}d</span>
        <span className="text-[10px] text-muted-foreground">Longest stretch</span>
      </div>
    </Card>
  );
}
