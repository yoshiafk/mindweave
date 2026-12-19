"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { MOODS, MOOD_CONFIG } from "@/types";
import { MoodIllustration } from "@/components/shared/mood-illustration";

interface MoodDistributionProps {
  distribution: Record<string, number>;
}

export function MoodDistribution({ distribution }: MoodDistributionProps) {
  const total = Object.values(distribution).reduce((sum, v) => sum + v, 0);

  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-3">
      <h3 className="text-sm font-semibold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
        Mood Balance
      </h3>

      <div className="flex flex-col gap-2.5">
        {MOODS.map((mood) => {
          const count = distribution[mood] || 0;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const config = MOOD_CONFIG[mood];

          return (
            <div key={mood} className="flex items-center gap-3">
              <span className="w-20 text-xs flex items-center gap-1.5 shrink-0">
                <MoodIllustration mood={mood} size="xs" />
                <span className="text-muted-foreground">{config.label}</span>
              </span>
              <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: config.cssVar }}
                />
              </div>
              <span className="w-9 text-right text-[11px] font-medium text-muted-foreground">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
