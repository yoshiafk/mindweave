"use client";

import React, { useRef } from "react";
import { JOURNAL_TAGS, JOURNAL_TAG_LABELS_ID } from "@/types";
import { Badge } from "@/components/ui/badge";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface TagPickerProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  language?: "en" | "id";
}

export function TagPicker({
  selectedTags,
  onChange,
  maxTags = 10,
  language = "en",
}: TagPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTagToggle = (tag: string) => {
    triggerHaptic("light");
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else {
      if (selectedTags.length < maxTags) {
        onChange([...selectedTags, tag]);
      }
    }
  };

  return (
    <div className="w-full flex flex-col gap-2 py-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 font-sans tracking-wide">
          {language === "id" ? "Tema (opsional)" : "Themes (optional)"}
        </span>
        <span className="text-[10px] text-neutral-400 dark:text-neutral-500">
          {selectedTags.length}/{maxTags} {language === "id" ? "dipilih" : "selected"}
        </span>
      </div>

      {/* Horizontal scroll container with hidden scrollbar */}
      <div
        ref={containerRef}
        className="w-full flex overflow-x-auto gap-1.5 py-1 px-0.5 scrollbar-none select-none scroll-smooth"
        style={{
          msOverflowStyle: "none",
          scrollbarWidth: "none",
        }}
      >
        {JOURNAL_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag);
          
          return (
            <button
              key={tag}
              type="button"
              onClick={() => handleTagToggle(tag)}
              className="focus:outline-none shrink-0 active:scale-95 transition-transform duration-150 touch-manipulation"
            >
              <Badge
                className={cn(
                  "px-3 py-1 text-[11px] rounded-full border transition-all duration-300 font-sans font-normal",
                  isSelected
                    ? "bg-primary hover:bg-brand-hover text-primary-foreground border-brand dark:bg-brand dark:hover:bg-brand-hover dark:text-neutral-900 dark:border-brand font-medium scale-[1.03] shadow-sm"
                    : "bg-surface-sunken/70 hover:bg-muted border-border/60 text-muted-foreground hover:text-foreground"
                )}
              >
                {language === "id" ? JOURNAL_TAG_LABELS_ID[tag] : tag}
              </Badge>
            </button>
          );
        })}
      </div>
    </div>
  );
}
