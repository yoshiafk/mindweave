"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { type Mood, MOOD_CONFIG } from "@/types";
import { MoodIllustration } from "@/components/shared/mood-illustration";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight, Mic } from "lucide-react";
import { stripHtmlToText } from "@/lib/sanitize";

interface EntryCardProps {
  entry: {
    id: number;
    entryDate: string | Date;
    entryText: string;
    moodBefore?: string | null;
    moodAfter?: string | null;
    tags: string[];
    wordCount?: number | null;
    isVoiceTranscription?: boolean;
  };
}

export function EntryCard({ entry }: EntryCardProps) {
  const dateObj = new Date(entry.entryDate);
  const formattedDate = format(dateObj, "MMM d, yyyy");
  const plainTextSnippet = stripHtmlToText(entry.entryText);

  const moodBeforeConfig = entry.moodBefore ? MOOD_CONFIG[entry.moodBefore as Mood] : null;
  const moodAfterConfig = entry.moodAfter ? MOOD_CONFIG[entry.moodAfter as Mood] : null;

  return (
    <Link
      href={`/journal/${entry.id}`}
      className="block group bg-card p-5 rounded-2xl border border-border hover:border-brand/40 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden active:scale-[0.99]"
    >
      {/* Background soft glow based on mood after */}
      {moodAfterConfig && (
        <div
          className="absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[40px] opacity-10 pointer-events-none"
          style={{ backgroundColor: moodAfterConfig.cssVar }}
        />
      )}

      <div className="flex flex-col gap-3">
        {/* Card Header: Date & Mood Progression */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-neutral-400 dark:text-neutral-500 font-sans tracking-wide">
            {formattedDate}
          </span>

          <div className="flex items-center gap-1 bg-surface-sunken border border-border px-2 py-1 rounded-full select-none">
            {moodBeforeConfig && (
              <span className="inline-flex items-center" title={`Before: ${moodBeforeConfig.label}`}>
                <MoodIllustration mood={entry.moodBefore as Mood} size="sm" />
              </span>
            )}

            {moodBeforeConfig && moodAfterConfig && entry.moodBefore !== entry.moodAfter && (
              <ArrowRight aria-hidden="true" className="w-2.5 h-2.5 text-neutral-400 dark:text-neutral-600 mx-0.5 stroke-[2.5]" />
            )}

            {moodAfterConfig && entry.moodBefore !== entry.moodAfter && (
              <span className="inline-flex items-center" title={`After: ${moodAfterConfig.label}`}>
                <MoodIllustration mood={entry.moodAfter as Mood} size="sm" />
              </span>
            )}
          </div>
        </div>

        {/* Card Title/Snippet */}
        <p className="text-xs text-neutral-600 dark:text-neutral-300 font-sans leading-relaxed line-clamp-3 group-hover:text-neutral-800 dark:group-hover:text-neutral-100 transition-colors">
          {plainTextSnippet || <span className="italic opacity-50">Empty entry</span>}
        </p>

        {/* Card Footer: Tags & Word Count */}
        <div className="flex items-center justify-between pt-1 border-t border-neutral-50 dark:border-neutral-800/60 mt-1">
          <div className="flex items-center gap-1.5 overflow-hidden max-w-[70%]">
            {entry.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                className="bg-surface-sunken/50 border-border/40 text-neutral-500 text-[9px] font-sans font-normal px-2 py-0.5 rounded-full shrink-0 dark:bg-neutral-800/50 dark:border-neutral-700/30 dark:text-neutral-400"
              >
                #{tag}
              </Badge>
            ))}
            {entry.tags.length > 3 && (
              <span className="text-[9px] text-neutral-400 font-sans">
                +{entry.tags.length - 3}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {entry.isVoiceTranscription && (
              <span
                className="inline-flex items-center gap-1 text-[9px] text-brand font-medium"
                title="Voice entry"
              >
                <Mic aria-hidden="true" className="w-3 h-3" />
                <span className="sr-only">Voice entry</span>
              </span>
            )}
            {entry.wordCount !== undefined && entry.wordCount !== null && (
              <span className="flex items-center gap-1 text-[9px] text-neutral-400 dark:text-neutral-500 font-sans font-medium">
                <FileText className="w-3 h-3 text-neutral-400" />
                {entry.wordCount} words
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
