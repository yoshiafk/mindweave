"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  DAILY_CONTEXT_FACTORS,
  EMOTION_NUANCES_BY_MOOD,
} from "@/lib/emotions";
import { triggerHaptic } from "@/lib/haptics";
import type { Mood } from "@/types";
import { cn } from "@/lib/utils";

interface EmotionContextPickerProps {
  mood: Mood;
  emotionNuances: string[];
  contextFactors: string[];
  onChangeNuances: (next: string[]) => void;
  onChangeContext: (next: string[]) => void;
  language?: "en" | "id";
}

const MAX_NUANCES = 4;
const MAX_CONTEXT = 5;

export function EmotionContextPicker({
  mood,
  emotionNuances,
  contextFactors,
  onChangeNuances,
  onChangeContext,
  language = "en",
}: EmotionContextPickerProps) {
  const [expanded, setExpanded] = useState(
    emotionNuances.length > 0 || contextFactors.length > 0
  );

  const nuances = EMOTION_NUANCES_BY_MOOD[mood] ?? [];
  const selectedCount = emotionNuances.length + contextFactors.length;

  const toggleNuance = (id: string) => {
    triggerHaptic("selection");
    if (emotionNuances.includes(id)) {
      onChangeNuances(emotionNuances.filter((n) => n !== id));
    } else if (emotionNuances.length < MAX_NUANCES) {
      onChangeNuances([...emotionNuances, id]);
    }
  };

  const toggleContext = (id: string) => {
    triggerHaptic("selection");
    if (contextFactors.includes(id)) {
      onChangeContext(contextFactors.filter((c) => c !== id));
    } else if (contextFactors.length < MAX_CONTEXT) {
      onChangeContext([...contextFactors, id]);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => {
          triggerHaptic("light");
          setExpanded((prev) => !prev);
        }}
        className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full text-[11px] font-medium text-muted-foreground hover:text-brand hover:bg-brand-soft/50 transition-colors"
      >
        <span>
          {language === "id"
            ? "Tambah detail perasaan & konteks (opsional)"
            : "Add nuance & context (optional)"}
        </span>
        {selectedCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-brand-soft text-brand text-[10px] font-semibold">
            {selectedCount}
          </span>
        )}
        {expanded ? (
          <ChevronUp aria-hidden="true" className="w-3.5 h-3.5" />
        ) : (
          <ChevronDown aria-hidden="true" className="w-3.5 h-3.5" />
        )}
      </button>

      {expanded && (
        <div className="w-full rounded-2xl bg-surface-sunken/70 border border-border/70 p-4 flex flex-col gap-4">
          {/* Granular emotions for current mood */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-foreground">
                {language === "id"
                  ? "Lebih spesifiknya terasa seperti..."
                  : "More specifically, it feels..."}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {emotionNuances.length}/{MAX_NUANCES}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nuances.map((item) => {
                const active = emotionNuances.includes(item.id);
                const disabled = !active && emotionNuances.length >= MAX_NUANCES;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => toggleNuance(item.id)}
                    className={cn(
                      "min-h-8 px-3 rounded-full text-[11px] font-medium border transition-colors touch-manipulation",
                      active
                        ? "bg-brand-soft border-brand text-brand"
                        : "bg-card border-border text-muted-foreground hover:border-brand/40 hover:text-foreground disabled:opacity-45"
                    )}
                  >
                    {item.label[language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily context factors */}
          <div className="flex flex-col gap-2 border-t border-border/50 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-foreground">
                {language === "id"
                  ? "Konteks hari ini"
                  : "What shaped today"}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {contextFactors.length}/{MAX_CONTEXT}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DAILY_CONTEXT_FACTORS.map((item) => {
                const active = contextFactors.includes(item.id);
                const disabled = !active && contextFactors.length >= MAX_CONTEXT;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => toggleContext(item.id)}
                    className={cn(
                      "min-h-8 px-3 rounded-full text-[11px] font-medium border transition-colors touch-manipulation",
                      active
                        ? "bg-warm-soft border-warm/60 text-foreground"
                        : "bg-card border-border text-muted-foreground hover:border-brand/40 hover:text-foreground disabled:opacity-45"
                    )}
                  >
                    {item.label[language]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
