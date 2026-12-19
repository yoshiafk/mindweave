"use client";

import React, { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, BarChart3, BookOpen, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import {
  useAcknowledgeInsight,
  useGenerateInsights,
  useInsightsStats,
  useMilestones,
  useMonthlyReport,
  usePatternInsights,
} from "@/hooks/use-insights";
import { StreakCard } from "@/components/insights/streak-card";
import { MoodChart } from "@/components/insights/mood-chart";
import { MoodDistribution } from "@/components/insights/mood-distribution";
import { TagCloud } from "@/components/insights/tag-cloud";
import { WritingStats } from "@/components/insights/writing-stats";
import { InsightCard } from "@/components/insights/insight-card";
import { MilestoneCard } from "@/components/insights/milestone-card";
import { PremiumGate } from "@/components/shared/premium-gate";
import { CardListSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PERMISSIONS } from "@/config/permissions";

export default function InsightsPage() {
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const { hasPermission } = useAuth();
  const canViewInsights = hasPermission(PERMISSIONS.VIEW_PATTERN_INSIGHTS);

  const { data: stats, isLoading } = useInsightsStats(range);
  const { data: insights = [] } = usePatternInsights(canViewInsights);
  const { data: milestones = [] } = useMilestones();
  const generateInsights = useGenerateInsights();
  const acknowledge = useAcknowledgeInsight();
  const monthlyReport = useMonthlyReport();

  const handleRefreshInsights = async () => {
    try {
      await generateInsights.mutateAsync();
      toast.success("New patterns noticed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not look for patterns right now.");
    }
  };

  const handleGenerateReport = async () => {
    const now = new Date();
    const month = format(now, "yyyy-MM");
    const monthLabel = format(now, "MMMM");
    try {
      await monthlyReport.mutateAsync(month);
      toast.success(`Your ${monthLabel} reflection is ready.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not weave your monthly reflection right now.");
    }
  };

  if (isLoading || !stats) {
    return (
      <div className="p-5 sm:p-6 md:p-8 lg:p-10 max-w-5xl w-full mx-auto">
        <CardListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-5xl w-full mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Reflections
          </h2>
          <p className="text-xs text-muted-foreground">
            Quiet observations from your writing over time.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/insights/timeline" />}
          variant="outline"
          size="sm"
          className="rounded-full text-xs h-8 gap-1 px-3 shrink-0"
        >
          Calendar
          <ArrowRight className="w-3 h-3" />
        </Button>
      </div>

      <StreakCard
        current={stats.streaks.current}
        longest={stats.streaks.longest}
        recentDays={stats.streaks.recentDays}
      />

      {stats.distinctDays < 7 && (
        <Card className="rounded-2xl border-dashed border-border p-4 flex flex-col gap-2 bg-muted/30">
          <div className="flex items-center gap-2 text-xs font-medium text-[#4A5B7C] dark:text-[#8FA1C4]">
            <BarChart3 className="w-4 h-4" />
            Gathering your patterns ({stats.distinctDays}/7 days)
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Write on at least 7 days so MindWeave can notice gentle patterns in your entries.
          </p>
          <Progress value={Math.min(100, (stats.distinctDays / 7) * 100)} />
        </Card>
      )}

      <MoodChart
        data={stats.moodTimeline}
        range={range}
        onRangeChange={setRange}
      />

      <WritingStats
        totalEntries={stats.totalEntries}
        totalWords={stats.wordCount.total}
        averageWords={stats.wordCount.average}
        entriesThisMonth={stats.volume.month}
      />

      <MoodDistribution distribution={stats.moodDistribution} />

      <TagCloud tags={stats.commonTags} />

      {/* Emotional Patterns */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Emotional Patterns
          </h3>
          {canViewInsights && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefreshInsights}
              disabled={generateInsights.isPending}
              className="h-7 text-[11px] gap-1 text-[#4A5B7C] dark:text-[#8FA1C4]"
            >
              <RefreshCw className={`w-3 h-3 ${generateInsights.isPending ? "animate-spin" : ""}`} />
              Check for Patterns
            </Button>
          )}
        </div>

        <PremiumGate
          permission={PERMISSIONS.VIEW_PATTERN_INSIGHTS}
          feature="Emotional Patterns"
          description="Notice recurring triggers, calming habits, and emotional shifts in your own words."
        >
          {insights.length === 0 ? (
            <Card className="rounded-2xl border-dashed border-border p-5 text-center text-xs text-muted-foreground">
              Tap Check for Patterns once you have written on 7 or more days.
            </Card>
          ) : (
            <div className="flex flex-col gap-2.5">
              {insights.slice(0, 6).map((ins) => (
                <InsightCard
                  key={ins.id}
                  insight={ins}
                  onAcknowledge={(id) => acknowledge.mutate(id)}
                />
              ))}
            </div>
          )}
        </PremiumGate>
      </section>

      {/* Monthly Reflection */}
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Monthly Reflection
        </h3>
        <PremiumGate
          permission={PERMISSIONS.GENERATE_MONTHLY_REPORT}
          feature="Monthly Reflection"
          description="Read back your month as a quiet reflection on recurring themes, strengths, and gentle prompts for the weeks ahead."
        >
          <Card className="rounded-2xl border-border p-4 flex flex-col gap-3">
            {monthlyReport.data ? (
              <div className="flex flex-col gap-2 text-xs leading-relaxed">
                <h4 className="font-serif font-semibold text-sm text-[#4A5B7C] dark:text-[#8FA1C4]">
                  {/^\d{4}-\d{2}$/.test(monthlyReport.data.month)
                    ? `${format(new Date(`${monthlyReport.data.month}-01T00:00:00`), "MMMM yyyy")} in Reflection`
                    : monthlyReport.data.month}
                </h4>
                <p className="text-foreground/90 whitespace-pre-line">
                  {monthlyReport.data.summary}
                </p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Look back on {format(new Date(), "MMMM yyyy")}: recurring themes, quiet strengths, and prompts for the month ahead.
              </p>
            )}
            <Button
              size="sm"
              onClick={handleGenerateReport}
              disabled={monthlyReport.isPending}
              className="w-full rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-9 text-xs gap-1.5"
            >
              {monthlyReport.isPending ? (
                <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
              )}
              Weave {format(new Date(), "MMMM")}&apos;s Reflection
            </Button>
          </Card>
        </PremiumGate>
      </section>

      {/* Milestones */}
      {milestones.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Milestones
          </h3>
          <div className="flex flex-col gap-2">
            {milestones.map((m) => (
              <MilestoneCard key={m.id} milestone={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
