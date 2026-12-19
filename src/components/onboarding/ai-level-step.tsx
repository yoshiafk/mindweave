"use client";

import React from "react";
import { ArrowLeft, BookOpen, Lightbulb, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AI_LEVELS, AI_LEVEL_CONFIG, type AiLevel } from "@/types";
import { cn } from "@/lib/utils";

interface AiLevelStepProps {
  value: AiLevel;
  onChange: (value: AiLevel) => void;
  onNext: () => void;
  onBack: () => void;
}

export function AiLevelStep({ value, onChange, onNext, onBack }: AiLevelStepProps) {
  return (
    <div className="flex flex-col justify-between min-h-[65vh] gap-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <span className="text-xs font-medium text-muted-foreground">2 of 3</span>
      </div>

      <div className="flex flex-col gap-5">
        <div className="text-center flex flex-col gap-2">
          <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Choose how MindWeave supports you
          </h2>
          <p className="text-xs text-muted-foreground max-w-[300px] mx-auto leading-relaxed">
          MindWeave gently transforms your writing into perspective, never clinical and always on your terms.
        </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4]" />
            <span className="text-[11px] font-medium leading-tight">Weekly stories</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1.5">
            <Lightbulb aria-hidden="true" className="w-4 h-4 text-[#94602B] dark:text-[#E2B887]" />
            <span className="text-[11px] font-medium leading-tight">Emotional patterns</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-3 flex flex-col items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#B8A9C9]" />
            <span className="text-[11px] font-medium leading-tight">Gentle reflections</span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <p className="text-xs font-medium text-foreground">
            How much guidance would you like?
          </p>
          {AI_LEVELS.map((level) => {
            const config = AI_LEVEL_CONFIG[level];
            const selected = value === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onChange(level)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3",
                  selected
                    ? "bg-[#4A5B7C]/8 border-[#4A5B7C] dark:bg-[#8FA1C4]/10 dark:border-[#8FA1C4]"
                    : "bg-card border-border hover:border-[#4A5B7C]/40"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 mt-0.5 shrink-0 flex items-center justify-center",
                    selected ? "border-[#4A5B7C] dark:border-[#8FA1C4]" : "border-muted-foreground/40"
                  )}
                >
                  {selected && (
                    <div className="w-2 h-2 rounded-full bg-[#4A5B7C] dark:bg-[#8FA1C4]" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{config.label}</span>
                    {"recommended" in config && config.recommended && (
                      <Badge variant="secondary" className="text-[10px] py-0 px-2">
                        Recommended
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{config.description}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Button
        onClick={onNext}
        className="w-full h-12 rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white font-medium shadow-sm"
      >
        Continue
      </Button>
    </div>
  );
}
