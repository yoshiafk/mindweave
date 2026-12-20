"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import { useEntry, useDeleteEntry } from "@/hooks/use-entries";
import { EntryEditor } from "@/components/journal/entry-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { format } from "date-fns";
import { type Mood, MOOD_CONFIG } from "@/types";
import { MoodIllustration } from "@/components/shared/mood-illustration";
import { sanitizeJournalHtml } from "@/lib/sanitize";
import {
  getContextFactorLabel,
  getEmotionNuanceLabel,
} from "@/lib/emotions";
import { usePreferences } from "@/hooks/use-preferences";
import { AiReflectionCard } from "@/components/journal/ai-reflection-card";
import { PremiumGate } from "@/components/shared/premium-gate";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { PERMISSIONS } from "@/config/permissions";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  ArrowRight,
  FileText,
  Clock,
  Lock,
  Loader2,
  Feather,
  Mic,
} from "lucide-react";

interface SingleEntryPageProps {
  params: Promise<{ id: string }>;
}

export default function SingleEntryPage({ params }: SingleEntryPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const entryId = parseInt(id, 10);

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { hasPermission } = useAuth();
  const { data: preferences } = usePreferences();
  const uiLang: "en" | "id" = preferences?.preferredLanguage === "id" ? "id" : "en";
  const canReflect = hasPermission(PERMISSIONS.RECEIVE_AI_REFLECTIONS);

  // Fetch entry using React Query hook
  const { data: entry, isLoading, isError, error, refetch } = useEntry(entryId);
  const deleteMutation = useDeleteEntry();

  const handleBack = () => {
    router.push("/journal");
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(entryId);
      toast.success("Entry removed.");
      router.push("/journal");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete entry.";
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <Loader2 aria-hidden="true" className="w-8 h-8 text-brand animate-spin mb-4" />
        <p className="text-xs text-muted-foreground font-sans">Opening your journal...</p>
      </div>
    );
  }

  const isHistoryLocked =
    isError &&
    error instanceof Error &&
    (error.message.includes("older than 7 days") || error.message.includes("Upgrade"));

  if (isHistoryLocked) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-3xl mx-auto select-none">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 dark:bg-amber-400/10 flex items-center justify-center border border-amber-500/20 mb-6">
          <Lock className="w-7 h-7 text-amber-600 dark:text-amber-400" />
        </div>
        <h3 className="text-lg font-bold font-serif text-brand mb-3">
          From Your Archive
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-8 max-w-[280px]">
          This entry is from more than 7 days ago. Premium keeps your entire journal archive open whenever you want to look back.
        </p>
        <div className="flex flex-col gap-3 w-full px-4">
          <Button
            onClick={() => router.push("/settings")}
            className="w-full bg-primary hover:bg-brand-hover dark:bg-brand dark:hover:bg-brand-hover text-white dark:text-neutral-900 rounded-full font-sans text-xs h-10 shadow-sm"
          >
            Explore Premium
          </Button>
          <Button
            variant="ghost"
            onClick={handleBack}
            className="w-full text-xs font-sans text-neutral-500 dark:text-neutral-400"
          >
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (isError || !entry) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none">
        <p className="text-xs text-red-500 font-sans mb-4">
          {error instanceof Error ? error.message : "Failed to load entry details."}
        </p>
        <Button
          onClick={handleBack}
          className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-full font-sans text-xs px-6 py-2 h-auto"
        >
          Return to Journal
        </Button>
      </div>
    );
  }

  if (isEditing) {
    // Format entry date to YYYY-MM-DD
    const entryDateStr = format(new Date(entry.entryDate), "yyyy-MM-dd");
    
    return (
      <div className="flex-1 flex flex-col p-6">
        <EntryEditor
          entryDate={entryDateStr}
          moodBefore={entry.moodBefore as Mood}
          selectedTags={entry.tags}
          emotionNuances={entry.emotionNuances ?? []}
          contextFactors={entry.contextFactors ?? []}
          templateUsed={entry.templateUsed ?? null}
          initialIsVoiceTranscription={Boolean(entry.isVoiceTranscription)}
          initialEntryId={entry.id}
          initialContent={entry.entryText}
          language={uiLang}
          onSuccess={() => {
            setIsEditing(false);
            refetch();
          }}
          onBack={() => setIsEditing(false)}
        />
      </div>
    );
  }

  // Formatting date for displaying
  const dateObj = new Date(entry.entryDate);
  const dateFormatted = format(dateObj, "EEEE, MMMM d, yyyy");
  const timeFormatted = format(new Date(entry.createdAt), "h:mm a");

  const moodBeforeConfig = entry.moodBefore ? MOOD_CONFIG[entry.moodBefore as Mood] : null;
  const moodAfterConfig = entry.moodAfter ? MOOD_CONFIG[entry.moodAfter as Mood] : null;

  // Retrieve the latest AI reflection
  const latestReflection = entry.reflections?.[0];

  return (
    <div className="flex-1 flex flex-col p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-3xl w-full mx-auto select-none relative">
      {/* Top Header Navigation Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border/60 dark:border-neutral-800/60 mb-6">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back to journal"
          className="min-h-11 min-w-11 flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-muted-foreground hover:text-foreground -ml-2"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(true)}
            className="w-11 h-11 rounded-full text-muted-foreground hover:text-brand"
            aria-label="Edit entry"
          >
            <Edit2 aria-hidden="true" className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowDeleteConfirm(true)}
            className="w-11 h-11 rounded-full text-muted-foreground hover:text-destructive"
            aria-label="Delete entry"
          >
            <Trash2 aria-hidden="true" className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Entry Info */}
      <div className="flex flex-col gap-6">
        {/* Header Metadata */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold font-serif text-brand leading-tight">
            {dateFormatted}
          </h2>
          
          <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-400 dark:text-neutral-500 font-sans">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeFormatted}
            </span>
            {entry.wordCount !== undefined && entry.wordCount !== null && (
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {entry.wordCount} words
              </span>
            )}
            {entry.isVoiceTranscription && (
              <span className="inline-flex items-center gap-1 text-brand font-medium">
                <Mic aria-hidden="true" className="w-3 h-3" />
                {uiLang === "id" ? "Catatan suara" : "Voice note"}
              </span>
            )}
          </div>
        </div>

        {/* Mood Progression & Tags */}
        <div className="flex flex-col gap-3 py-3 border-y border-border/40 dark:border-neutral-800/40">
          {/* Mood block */}
          {(moodBeforeConfig || moodAfterConfig) && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-400 dark:text-neutral-500 font-sans">
                Emotional Shift
              </span>
              
              <div className="flex items-center gap-1.5 bg-surface-sunken px-3 py-1 rounded-full border border-border/60">
                {moodBeforeConfig && (
                  <span className="flex items-center gap-1.5 font-sans">
                    <MoodIllustration mood={entry.moodBefore as Mood} size="sm" />
                    <span className="text-[11px] text-foreground/80">{moodBeforeConfig.label}</span>
                  </span>
                )}

                {moodBeforeConfig && moodAfterConfig && entry.moodBefore !== entry.moodAfter && (
                  <ArrowRight aria-hidden="true" className="w-3 h-3 text-neutral-400 dark:text-neutral-600 stroke-[2.5]" />
                )}

                {moodAfterConfig && entry.moodBefore !== entry.moodAfter && (
                  <span className="flex items-center gap-1.5 font-sans">
                    <MoodIllustration mood={entry.moodAfter as Mood} size="sm" />
                    <span className="text-[11px] text-foreground/80">{moodAfterConfig.label}</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Tags list */}
          {entry.tags.length > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-neutral-400 dark:text-neutral-500 font-sans">
                Themes
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {entry.tags.map((tag: string) => (
                  <Badge
                    key={tag}
                    className="bg-surface-sunken/50 border-border/40 text-neutral-500 text-[10px] font-sans font-normal px-2.5 py-0.5 rounded-full dark:bg-neutral-800/50 dark:border-neutral-700/30 dark:text-neutral-400"
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Nuanced feelings */}
          {entry.emotionNuances && entry.emotionNuances.length > 0 && (
            <div className="flex items-center justify-between text-xs gap-4">
              <span className="font-medium text-neutral-400 dark:text-neutral-500 font-sans shrink-0">
                {uiLang === "id" ? "Nuansa Rasa" : "Feelings"}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {entry.emotionNuances.map((nuance: string) => (
                  <Badge
                    key={nuance}
                    className="bg-brand-soft/70 border-brand/25 text-brand text-[10px] font-sans font-medium px-2.5 py-0.5 rounded-full"
                  >
                    {getEmotionNuanceLabel(nuance, uiLang)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Daily context */}
          {entry.contextFactors && entry.contextFactors.length > 0 && (
            <div className="flex items-center justify-between text-xs gap-4">
              <span className="font-medium text-neutral-400 dark:text-neutral-500 font-sans shrink-0">
                {uiLang === "id" ? "Konteks" : "Context"}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap justify-end">
                {entry.contextFactors.map((factor: string) => (
                  <Badge
                    key={factor}
                    className="bg-warm-soft/70 border-warm/40 text-foreground/80 text-[10px] font-sans font-normal px-2.5 py-0.5 rounded-full"
                  >
                    {getContextFactorLabel(factor, uiLang)}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Entry Text Render */}
        <div
          className="prose dark:prose-invert font-serif text-sm leading-relaxed text-neutral-700 dark:text-neutral-300 min-h-[150px]"
          dangerouslySetInnerHTML={{ __html: sanitizeJournalHtml(entry.entryText) }}
        />

        {/* AI Reflection Box */}
        <div className="mt-4 flex flex-col gap-2">
          <PremiumGate
            permission={PERMISSIONS.RECEIVE_AI_REFLECTIONS}
            feature="Gentle Reflections"
            description="Receive a quiet, supportive reflection after each entry with Premium."
          >
            {latestReflection ? (
              <AiReflectionCard
                reflection={latestReflection}
                onTurnsUpdated={() => refetch()}
              />
            ) : canReflect ? (
              <div className="bg-muted/40 border border-dashed border-border p-5 rounded-2xl flex flex-col gap-1.5 items-center text-center py-6">
                <Feather aria-hidden="true" className="w-4 h-4 text-muted-foreground" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  No reflection yet
                </span>
                <p className="text-[11px] text-muted-foreground max-w-[240px] leading-relaxed">
                  Reflections appear here once turned on in your Settings.
                </p>
              </div>
            ) : null}
          </PremiumGate>
        </div>
      </div>

      <ConfirmDeleteDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete this entry?"
        description="This cannot be undone. Any reflection attached to this entry will also be removed."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
