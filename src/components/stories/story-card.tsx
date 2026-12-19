"use client";

import React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { WeeklyStorySummary } from "@/types";
import { cn } from "@/lib/utils";

interface StoryCardProps {
  story: WeeklyStorySummary;
  featured?: boolean;
}

export function StoryCard({ story, featured = false }: StoryCardProps) {
  const start = format(new Date(story.weekStartDate), "MMM d");
  const end = format(new Date(story.weekEndDate), "MMM d, yyyy");

  if (featured) {
    return (
      <Link
        href={`/stories/${story.id}`}
        className="block rounded-[20px] p-6 text-white shadow-md hover:shadow-lg transition-shadow bg-gradient-to-br from-[#233E33] via-[#2E5244] to-[#3B6454] dark:from-[#1B3028] dark:via-[#233E33] dark:to-[#2D4D40] border border-brand-border relative overflow-hidden group active:scale-[0.99]"
      >
        <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />

        <div className="flex flex-col gap-3 relative">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-widest text-white/80 font-medium">
              Week of {start} – {end}
            </span>
            {story.isFavorited && (
              <Heart className="w-4 h-4 fill-white text-white shrink-0" />
            )}
          </div>

          <h3 className="text-xl font-bold font-serif leading-snug">
            {story.storyTitle || "Your Weekly Story"}
          </h3>

          <p className="text-sm font-serif text-white/90 leading-relaxed line-clamp-3">
            &ldquo;{story.preview}&rdquo;
          </p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              {story.entryCount != null && (
                <Badge className="bg-white/20 text-white border-0 text-[10px] hover:bg-white/25">
                  {story.entryCount} entries
                </Badge>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white group-hover:translate-x-0.5 transition-transform">
              Read Story
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/stories/${story.id}`}
      className={cn(
        "block rounded-2xl border border-border bg-card p-4 hover:border-brand/40 transition-all shadow-xs"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[11px] text-muted-foreground font-medium">
            {start} – {end}
          </span>
          <h4 className="text-sm font-semibold font-serif text-brand truncate">
            {story.storyTitle || "Weekly Story"}
          </h4>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {story.preview}
          </p>
        </div>
        {story.isFavorited && (
          <Heart className="w-3.5 h-3.5 fill-warm text-warm shrink-0 mt-1" />
        )}
      </div>
    </Link>
  );
}
