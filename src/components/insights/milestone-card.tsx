"use client";

import React from "react";
import { Award, BookOpen, Feather, Flame, Star } from "lucide-react";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import type { MilestoneItem } from "@/types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  first_entry: Feather,
  first_story: BookOpen,
  "7_day_streak": Flame,
  "30_day_streak": Star,
  "50_entries": Award,
  "100_entries": Star,
  "10000_words": Award,
};

export function MilestoneCard({ milestone }: { milestone: MilestoneItem }) {
  const Icon = ICONS[milestone.milestoneType] || Award;
  return (
    <Card className="rounded-2xl border-[#D4A574]/35 bg-[#D4A574]/[0.06] p-3.5 flex flex-row items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-[#94602B]/15 dark:bg-[#E2B887]/15 flex items-center justify-center shrink-0">
        <Icon aria-hidden="true" className="w-4 h-4 text-[#94602B] dark:text-[#E2B887]" />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-xs font-semibold truncate">
          {milestone.milestoneTitle || milestone.milestoneType}
        </span>
        <span className="text-[11px] text-muted-foreground truncate">
          {milestone.milestoneDescription}
        </span>
        <span className="text-[10px] text-muted-foreground/80">
          {format(new Date(milestone.achievedAt), "MMM d, yyyy")}
        </span>
      </div>
    </Card>
  );
}
