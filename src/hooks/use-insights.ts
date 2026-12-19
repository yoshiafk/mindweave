"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MilestoneItem, Mood, PatternInsightItem } from "@/types";
import type { MonthlyReportResult } from "@/lib/ai/report-generator";
import type { RecentRhythmDay } from "@/lib/streaks";

export interface InsightsStatsData {
  totalEntries: number;
  distinctDays: number;
  streaks: { current: number; longest: number; recentDays?: RecentRhythmDay[] };
  wordCount: { total: number; average: number };
  volume: { week: number; month: number };
  moodDistribution: Record<string, number>;
  commonTags: { name: string; count: number }[];
  moodTimeline: { date: string; mood: Mood; score: number }[];
}

export function useInsightsStats(range: "7d" | "30d" | "90d" = "30d") {
  return useQuery<InsightsStatsData>({
    queryKey: ["entry-stats", range],
    queryFn: async () => {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const res = await fetch(`/api/entries/stats?range=${range}&tz=${encodeURIComponent(tz)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load stats");
      return data.data;
    },
  });
}

export function usePatternInsights(enabled = true) {
  return useQuery<PatternInsightItem[]>({
    queryKey: ["pattern-insights"],
    enabled,
    queryFn: async () => {
      const res = await fetch("/api/ai/insights");
      if (res.status === 403) return [];
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load insights");
      return data.data;
    },
  });
}

export function useGenerateInsights() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/insights", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to analyze patterns");
      return data.data as PatternInsightItem[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pattern-insights"] });
    },
  });
}

export function useAcknowledgeInsight() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/ai/insights/${id}/acknowledge`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to acknowledge insight");
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pattern-insights"] });
    },
  });
}

export function useMilestones() {
  return useQuery<MilestoneItem[]>({
    queryKey: ["milestones"],
    queryFn: async () => {
      const res = await fetch("/api/milestones");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load milestones");
      return data.data;
    },
  });
}

export function useMonthlyReport() {
  return useMutation({
    mutationFn: async (month: string) => {
      const res = await fetch("/api/ai/monthly-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to generate monthly report");
      return data.data as MonthlyReportResult;
    },
  });
}
