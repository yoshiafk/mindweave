"use client";

import React from "react";
import { Check, Lightbulb, Shield, Sprout, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PatternInsightItem } from "@/types";

interface InsightCardProps {
  insight: PatternInsightItem;
  onAcknowledge?: (id: number) => void;
}

const INSIGHT_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  trigger: { label: "Trigger", icon: Zap, color: "text-[#94602B] dark:text-[#E2B887]" },
  coping_mechanism: { label: "What Helps", icon: Shield, color: "text-[#436654] dark:text-[#A3C2B1]" },
  mood_correlation: { label: "Pattern", icon: Lightbulb, color: "text-[#4A5B7C] dark:text-[#8FA1C4]" },
  writing_pattern: { label: "Growth", icon: Sprout, color: "text-[#436654] dark:text-[#A3C2B1]" },
};

export function InsightCard({ insight, onAcknowledge }: InsightCardProps) {
  const meta = INSIGHT_META[insight.insightType || "mood_correlation"] || INSIGHT_META.mood_correlation;
  const Icon = meta.icon;
  const occurrences =
    insight.supportingData && typeof insight.supportingData.occurrences === "number"
      ? insight.supportingData.occurrences
      : null;

  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 shrink-0 ${meta.color}`} />
          <h4 className="text-sm font-semibold leading-snug">
            {insight.insightTitle || "Pattern Noticed"}
          </h4>
        </div>
        <Badge variant="secondary" className="text-[10px] shrink-0">
          {meta.label}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">
        {insight.insightDescription}
      </p>

      <div className="flex items-center justify-between pt-1">
        {occurrences ? (
          <span className="text-[10px] text-muted-foreground">
            Noticed {occurrences} {occurrences === 1 ? "time" : "times"}
          </span>
        ) : (
          <span />
        )}

        {!insight.isAcknowledged && onAcknowledge && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onAcknowledge(insight.id)}
            className="h-7 text-[11px] rounded-full gap-1 text-[#4A5B7C] dark:text-[#8FA1C4]"
          >
            <Check className="w-3 h-3" />
            Got it
          </Button>
        )}
      </div>
    </Card>
  );
}
