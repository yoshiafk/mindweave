"use client";

import React from "react";
import {
  JOURNAL_TEMPLATES,
  type JournalTemplateId,
} from "@/lib/journal-templates";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface TemplatePickerProps {
  value: JournalTemplateId;
  onChange: (templateId: JournalTemplateId) => void;
  language?: "en" | "id";
}

export function TemplatePicker({
  value,
  onChange,
  language = "en",
}: TemplatePickerProps) {
  const activeTemplate =
    JOURNAL_TEMPLATES.find((t) => t.id === value) ?? JOURNAL_TEMPLATES[0];

  return (
    <div className="w-full flex flex-col gap-2">
      <span className="text-[11px] font-medium text-muted-foreground text-center">
        {language === "id" ? "Mulai dengan panduan (opsional)" : "Start with a gentle guide (optional)"}
      </span>
      <div
        role="group"
        aria-label={language === "id" ? "Pilihan panduan menulis" : "Writing template choices"}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        {JOURNAL_TEMPLATES.map((template) => {
          const active = template.id === value;
          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                triggerHaptic("selection");
                onChange(template.id);
              }}
              className={cn(
                "min-h-8 px-3 rounded-full text-[11px] font-medium border transition-colors touch-manipulation",
                active
                  ? "bg-brand-soft border-brand text-brand"
                  : "bg-card border-border text-muted-foreground hover:border-brand/40 hover:text-foreground"
              )}
            >
              {template.name[language]}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
        {activeTemplate.summary[language]}
      </p>
    </div>
  );
}
