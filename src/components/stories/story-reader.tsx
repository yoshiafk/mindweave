"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Heart, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmotionalJourney } from "@/components/stories/emotional-journey";
import { StoryStylePicker } from "@/components/stories/story-style-picker";
import { useGenerateStory, useToggleFavorite } from "@/hooks/use-stories";
import { triggerHaptic } from "@/lib/haptics";
import {
  NARRATIVE_STYLE_CONFIG,
  type EmotionalJourneyPoint,
  type NarrativeStyle,
  type WeeklyStoryDetail,
} from "@/types";
import { cn } from "@/lib/utils";

interface StoryReaderProps {
  story: WeeklyStoryDetail;
}

export function StoryReader({ story }: StoryReaderProps) {
  const router = useRouter();
  const toggleFavorite = useToggleFavorite();
  const generateStory = useGenerateStory();

  const [regenOpen, setRegenOpen] = useState(false);
  const [regenStyle, setRegenStyle] = useState<NarrativeStyle>(
    (story.narrativeStyle as NarrativeStyle) || "third_person"
  );

  const start = format(new Date(story.weekStartDate), "MMMM d");
  const end = format(new Date(story.weekEndDate), "MMMM d, yyyy");
  const styleLabel =
    NARRATIVE_STYLE_CONFIG[story.narrativeStyle as NarrativeStyle]?.label ||
    story.narrativeStyle;

  const paragraphs = story.storyContent
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleToggleFavorite = async () => {
    triggerHaptic("selection");
    try {
      await toggleFavorite.mutateAsync(story.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update favorite");
    }
  };

  const handleRegenerate = async () => {
    try {
      const weekStartDate = format(new Date(story.weekStartDate), "yyyy-MM-dd");
      const newStory = await generateStory.mutateAsync({
        weekStartDate,
        narrativeStyle: regenStyle,
      });
      setRegenOpen(false);
      triggerHaptic("success");
      toast.success("A new version of your story has been woven.");
      router.push(`/stories/${newStory.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reweave your story right now.");
    }
  };

  return (
    <article className="flex flex-col gap-6 p-6 pb-24 max-w-2xl w-full mx-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/stories"
          className="inline-flex items-center gap-1.5 min-h-11 px-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          Back to Stories
        </Link>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setRegenOpen(true)}
            className="rounded-full h-11 w-11 text-muted-foreground"
            aria-label="Reweave story"
          >
            <RefreshCw aria-hidden="true" className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleFavorite}
            className="rounded-full h-11 w-11"
            aria-label={story.isFavorited ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={story.isFavorited}
          >
            <Heart
              aria-hidden="true"
              className={cn(
                "w-4 h-4 transition-colors",
                story.isFavorited
                  ? "fill-[#9E4747] text-[#9E4747]"
                  : "text-muted-foreground"
              )}
            />
          </Button>
        </div>
      </div>

      <header className="flex flex-col gap-2 text-center py-2">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-medium">
          {start} – {end}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4] leading-tight">
          {story.storyTitle || "Your Weekly Story"}
        </h1>
        <div className="flex items-center justify-center gap-2 pt-1">
          <Badge variant="secondary" className="text-[10px]">
            {styleLabel}
          </Badge>
          {story.entryCount != null && (
            <Badge variant="outline" className="text-[10px]">
              {story.entryCount} entries
            </Badge>
          )}
        </div>
      </header>

      <Card className="rounded-2xl border-border p-4 bg-card/80">
        <EmotionalJourney
          points={story.emotionalJourney as EmotionalJourneyPoint[] | null}
        />
      </Card>

      <div className="rounded-3xl bg-gradient-to-b from-[#4A5B7C]/[0.03] to-[#B8A9C9]/[0.06] border border-border/60 px-6 sm:px-10 py-8 flex flex-col gap-5">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="story-text text-foreground/90">
            {para}
          </p>
        ))}
        <hr className="w-12 mx-auto border-border" />
      </div>

      {story.highlightedQuotes && story.highlightedQuotes.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your Own Words
          </h2>
          {story.highlightedQuotes.map((quote, idx) => (
            <blockquote
              key={idx}
              className="border-l-2 border-[#B8A9C9] pl-4 py-1 font-serif italic text-base text-foreground/85"
            >
              &ldquo;{quote}&rdquo;
            </blockquote>
          ))}
        </section>
      )}

      {story.strengthRecognition && (
        <Card className="rounded-2xl border-[#436654]/30 bg-[#436654]/[0.07] dark:border-[#A3C2B1]/25 dark:bg-[#A3C2B1]/[0.08] p-5 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#436654] dark:text-[#A3C2B1]">
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
            Quiet Strength
          </span>
          <p className="text-sm leading-relaxed text-foreground/90">
            {story.strengthRecognition}
          </p>
        </Card>
      )}

      {story.keyThemes && story.keyThemes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Key Themes
          </h2>
          <div className="flex flex-wrap gap-2">
            {story.keyThemes.map((theme) => (
              <Badge
                key={theme}
                variant="secondary"
                className="rounded-full px-3 py-1 text-xs font-normal"
              >
                {theme}
              </Badge>
            ))}
          </div>
        </section>
      )}

      <Dialog open={regenOpen} onOpenChange={setRegenOpen}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">Reweave Story</DialogTitle>
            <DialogDescription className="text-xs">
              Choose a voice to weave this week&apos;s entries anew.
            </DialogDescription>
          </DialogHeader>
          <StoryStylePicker value={regenStyle} onChange={setRegenStyle} />
          <Button
            onClick={handleRegenerate}
            disabled={generateStory.isPending}
            className="w-full rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-10 gap-2 mt-2"
          >
            {generateStory.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Reweave Story
          </Button>
        </DialogContent>
      </Dialog>
    </article>
  );
}
