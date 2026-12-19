"use client";

import React from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { MOOD_CONFIG, type Mood } from "@/types";
import { cn } from "@/lib/utils";

interface MoodChartProps {
  data: { date: string; mood: Mood; score: number }[];
  range: "7d" | "30d" | "90d";
  onRangeChange: (range: "7d" | "30d" | "90d") => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: "Heavy",
  2: "Sad",
  3: "Okay",
  4: "Good",
  5: "Great",
};

export function MoodChart({ data, range, onRangeChange }: MoodChartProps) {
  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold font-serif text-brand">
          Mood Over Time
        </h3>
        <div className="flex items-center gap-1 bg-muted/60 rounded-full p-0.5">
          {(["7d", "30d", "90d"] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onRangeChange(opt)}
              className={cn(
                "px-2.5 py-0.5 rounded-full text-[10px] font-medium transition-colors",
                range === opt
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {data.length < 2 ? (
        <div className="h-44 flex items-center justify-center text-xs text-muted-foreground text-center px-4">
          Add a couple more entries to see your emotional rhythm unfold.
        </div>
      ) : (
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -26, bottom: 0 }}>
              <defs>
                <linearGradient id="mindweaveMoodFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="var(--brand)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tickFormatter={(val: string) => val.slice(5)}
                tick={{ fontSize: 10, fill: "currentColor", opacity: 0.55 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 3, 5]}
                tickFormatter={(v: number) => SCORE_LABELS[v] || ""}
                tick={{ fontSize: 10, fill: "currentColor", opacity: 0.55 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(_value, _name, item) => {
                  const mood = item?.payload?.mood as Mood | undefined;
                  const cfg = mood ? MOOD_CONFIG[mood] : null;
                  return cfg ? [cfg.label, "Mood"] : ["-", "Mood"];
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="var(--brand)"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#mindweaveMoodFill)"
                dot={{ r: 3.5, fill: "var(--brand)", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "var(--warm)" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
