"use client";

import React from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JOURNEY_REASONS, JOURNEY_REASON_CONFIG, type JourneyReason } from "@/types";
import { cn } from "@/lib/utils";

interface JourneyReasonStepProps {
  value: JourneyReason | null;
  onChange: (value: JourneyReason) => void;
  onComplete: (skip?: boolean) => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function JourneyReasonStep({
  value,
  onChange,
  onComplete,
  onBack,
  isSubmitting,
}: JourneyReasonStepProps) {
  return (
    <div className="flex flex-col justify-between min-h-[65vh] gap-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          disabled={isSubmitting}
          className="text-muted-foreground -ml-2"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <span className="text-xs font-medium text-muted-foreground">3 of 3</span>
      </div>

      <div className="flex flex-col gap-5">
        <div className="text-center flex flex-col gap-2">
          <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            What brings you here?
          </h2>
          <p className="text-xs text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
            Optional. This helps personalize your writing prompts.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {JOURNEY_REASONS.map((reason) => {
            const config = JOURNEY_REASON_CONFIG[reason];
            const selected = value === reason;
            return (
              <button
                key={reason}
                type="button"
                disabled={isSubmitting}
                onClick={() => onChange(reason)}
                className={cn(
                  "w-full text-left px-4 py-3.5 rounded-2xl border transition-all flex items-center gap-3",
                  selected
                    ? "bg-[#4A5B7C]/8 border-[#4A5B7C] dark:bg-[#8FA1C4]/10 dark:border-[#8FA1C4]"
                    : "bg-card border-border hover:border-[#4A5B7C]/40"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center",
                    selected ? "border-[#4A5B7C] dark:border-[#8FA1C4]" : "border-muted-foreground/40"
                  )}
                >
                  {selected && (
                    <div className="w-2 h-2 rounded-full bg-[#4A5B7C] dark:bg-[#8FA1C4]" />
                  )}
                </div>
                <span className="text-sm font-medium">{config.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          onClick={() => onComplete(false)}
          disabled={isSubmitting}
          className="w-full h-12 rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white font-medium shadow-sm gap-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Start Writing
        </Button>
        <Button
          variant="ghost"
          onClick={() => onComplete(true)}
          disabled={isSubmitting}
          className="w-full text-xs text-muted-foreground"
        >
          Skip this step
        </Button>
      </div>
    </div>
  );
}
