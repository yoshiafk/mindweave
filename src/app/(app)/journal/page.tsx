"use client";

import React, { useState } from "react";
import { MoodSelector } from "@/components/journal/mood-selector";
import { EmotionContextPicker } from "@/components/journal/emotion-context-picker";
import { TagPicker } from "@/components/journal/tag-picker";
import { TemplatePicker } from "@/components/journal/template-picker";
import { EntryEditor } from "@/components/journal/entry-editor";
import { EntryList } from "@/components/journal/entry-list";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  JOURNAL_LANGUAGES,
  JOURNAL_LANGUAGE_CONFIG,
  type JournalLanguage,
  type Mood,
} from "@/types";
import { EMOTION_NUANCES_BY_MOOD } from "@/lib/emotions";
import {
  getJournalTemplate,
  type JournalTemplateId,
} from "@/lib/journal-templates";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { PenLine } from "lucide-react";

export default function JournalPage() {
  const { data: preferences } = usePreferences();
  const updatePreferences = useUpdatePreferences();
  const [moodBefore, setMoodBefore] = useState<Mood | null>(null);
  const [emotionNuances, setEmotionNuances] = useState<string[]>([]);
  const [contextFactors, setContextFactors] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [templateId, setTemplateId] = useState<JournalTemplateId>("freeform");
  const [isWriting, setIsWriting] = useState(false);

  const handleMoodChange = (nextMood: Mood) => {
    setMoodBefore(nextMood);
    const validIds = new Set(
      (EMOTION_NUANCES_BY_MOOD[nextMood] ?? []).map((n) => n.id)
    );
    setEmotionNuances((prev) => prev.filter((id) => validIds.has(id)));
  };

  const preferredLanguage: JournalLanguage = preferences?.preferredLanguage ?? "auto";
  const uiLang: "en" | "id" = preferredLanguage === "id" ? "id" : "en";

  // Get today's date in YYYY-MM-DD format
  const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleStartWriting = () => {
    if (!moodBefore) {
      toast.error(
        uiLang === "id"
          ? "Pilih perasaanmu sebelum mulai menulis."
          : "Choose how you're feeling before you start."
      );
      return;
    }
    setIsWriting(true);
  };

  const handleSuccess = () => {
    toast.success(uiLang === "id" ? "Catatan tersimpan." : "Entry saved.");
    setIsWriting(false);
    setMoodBefore(null);
    setEmotionNuances([]);
    setContextFactors([]);
    setSelectedTags([]);
    setTemplateId("freeform");
  };

  const todayFormatted =
    uiLang === "id"
      ? format(new Date(), "d MMMM yyyy", { locale: idLocale })
      : format(new Date(), "MMMM d, yyyy");

  if (isWriting) {
    const selectedTemplate = getJournalTemplate(templateId);
    const initialContent =
      templateId !== "freeform" ? selectedTemplate?.html[uiLang] ?? "" : "";

    return (
      <div className="flex-1 flex flex-col p-6">
        <EntryEditor
          entryDate={getTodayDateString()}
          moodBefore={moodBefore}
          selectedTags={selectedTags}
          emotionNuances={emotionNuances}
          contextFactors={contextFactors}
          templateUsed={templateId !== "freeform" ? templateId : null}
          initialContent={initialContent}
          onSuccess={handleSuccess}
          onBack={() => setIsWriting(false)}
          language={uiLang}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 p-5 sm:p-6 md:p-8 lg:p-10 pb-20 max-w-3xl w-full mx-auto select-none">
      {/* Date display & introduction */}
      <div className="flex flex-col gap-1.5 text-center mt-2">
        <span className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500 font-sans tracking-widest">
          {uiLang === "id" ? "Jurnal Harian" : "Daily Journal"}
        </span>
        <h2 className="text-2xl font-bold font-serif text-brand">
          {todayFormatted}
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 font-sans">
          {uiLang === "id"
            ? "Ambil waktu sejenak untuk dirimu. Bagaimana kabar hatimu hari ini?"
            : "Take a quiet moment for yourself. How is your heart doing?"}
        </p>

        {/* Quick Journal & AI language switcher */}
        <div
          role="group"
          aria-label="Journal language"
          className="inline-flex items-center gap-1 mx-auto mt-2 p-1 rounded-xl bg-surface-sunken border border-border/70"
        >
          {JOURNAL_LANGUAGES.map((lang) => {
            const active = preferredLanguage === lang;
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  triggerHaptic("selection");
                  updatePreferences.mutate({ preferredLanguage: lang });
                }}
                className={cn(
                  "min-h-8 px-3 rounded-lg text-[11px] font-medium transition-colors",
                  active
                    ? "bg-card text-brand border border-border/80 shadow-xs"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                )}
              >
                {JOURNAL_LANGUAGE_CONFIG[lang].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pre-writing configuration card */}
      <div className="bg-white dark:bg-surface-card p-6 rounded-2xl border border-border dark:border-neutral-800 shadow-sm flex flex-col gap-6 items-center">
        {/* Mood select */}
        <MoodSelector
          value={moodBefore}
          onChange={handleMoodChange}
          label={
            uiLang === "id"
              ? "Bagaimana perasaanmu sebelum menulis?"
              : "How are you feeling before writing?"
          }
          language={uiLang}
        />

        {/* Optional granular feelings & daily context */}
        {moodBefore && (
          <EmotionContextPicker
            mood={moodBefore}
            emotionNuances={emotionNuances}
            contextFactors={contextFactors}
            onChangeNuances={setEmotionNuances}
            onChangeContext={setContextFactors}
            language={uiLang}
          />
        )}

        {/* Tag select */}
        <TagPicker
          selectedTags={selectedTags}
          onChange={setSelectedTags}
          maxTags={5}
          language={uiLang}
        />

        {/* Optional guided template */}
        <TemplatePicker
          value={templateId}
          onChange={setTemplateId}
          language={uiLang}
        />

        {/* Action Button */}
        <Button
          onClick={handleStartWriting}
          disabled={!moodBefore}
          className="w-full bg-primary hover:bg-brand-hover dark:bg-brand dark:hover:bg-brand-hover text-primary-foreground disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground disabled:border disabled:border-border rounded-xl font-sans text-xs h-11 gap-1.5 shadow-sm transition-colors"
        >
          <PenLine aria-hidden="true" className="w-3.5 h-3.5" />
          {uiLang === "id" ? "Mulai Menulis" : "Start Writing"}
        </Button>
      </div>

      {/* History section */}
      <div className="flex flex-col gap-4 mt-2">
        <EntryList />
      </div>
    </div>
  );
}
