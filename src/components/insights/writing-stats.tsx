"use client";

import React from "react";
import { Card } from "@/components/ui/card";

interface WritingStatsProps {
  totalEntries: number;
  totalWords: number;
  averageWords: number;
  entriesThisMonth: number;
}

export function WritingStats({
  totalEntries,
  totalWords,
  averageWords,
  entriesThisMonth,
}: WritingStatsProps) {
  const items = [
    { label: "Entries Written", value: totalEntries.toLocaleString() },
    { label: "Words Written", value: totalWords.toLocaleString() },
    { label: "Words per Entry", value: averageWords.toLocaleString() },
    { label: "This Month", value: entriesThisMonth.toLocaleString() },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <Card key={item.label} className="rounded-2xl border-border p-4 flex flex-col gap-0.5">
          <span className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            {item.value}
          </span>
          <span className="text-[11px] text-muted-foreground">{item.label}</span>
        </Card>
      ))}
    </div>
  );
}
