"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import { NARRATIVE_STYLES, NARRATIVE_STYLE_CONFIG, type NarrativeStyle } from "@/types";
import { cn } from "@/lib/utils";

interface StoryStylePickerProps {
  value: NarrativeStyle;
  onChange: (style: NarrativeStyle) => void;
}

export function StoryStylePicker({ value, onChange }: StoryStylePickerProps) {
  const { hasPermission } = useAuth();
  const canUseMultiple = hasPermission(PERMISSIONS.MULTIPLE_STORY_STYLES);

  return (
    <div className="flex flex-col gap-2">
      {NARRATIVE_STYLES.map((style) => {
        const config = NARRATIVE_STYLE_CONFIG[style];
        const locked = style !== "third_person" && !canUseMultiple;
        const selected = value === style;

        return (
          <button
            key={style}
            type="button"
            disabled={locked}
            onClick={() => onChange(style)}
            className={cn(
              "w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-1",
              selected
                ? "bg-[#4A5B7C]/8 border-[#4A5B7C] dark:bg-[#8FA1C4]/10 dark:border-[#8FA1C4]"
                : "bg-card border-border hover:border-[#4A5B7C]/40",
              locked && "opacity-60 cursor-not-allowed"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{config.label}</span>
              {locked && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#B8A9C9]/25 text-[#4A5B7C] dark:text-[#D5CBE0]">
                  <Lock className="w-2.5 h-2.5" />
                  Premium
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">{config.description}</span>
            <span className="text-[11px] font-serif italic text-muted-foreground/90 pt-0.5">
              {config.example}
            </span>
          </button>
        );
      })}
    </div>
  );
}
