"use client";

import React, { useState } from "react";
import { format, startOfWeek } from "date-fns";
import { BookOpen, Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useGenerateStory, useStories } from "@/hooks/use-stories";
import { triggerHaptic } from "@/lib/haptics";
import { useEntryStats } from "@/hooks/use-entries";
import { StoryCard } from "@/components/stories/story-card";
import { EmotionalJourney } from "@/components/stories/emotional-journey";
import { StoryStylePicker } from "@/components/stories/story-style-picker";
import { CardListSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EmotionalJourneyPoint, NarrativeStyle } from "@/types";

export default function StoriesPage() {
  const router = useRouter();
  const { data, isLoading } = useStories(1, 20);
  const { data: stats } = useEntryStats();
  const generateStory = useGenerateStory();

  const [genOpen, setGenOpen] = useState(false);
  const [style, setStyle] = useState<NarrativeStyle>("third_person");

  const stories = data?.data || [];
  const latest = stories[0];
  const archive = stories.slice(1);
  const weeklyEntriesCount = stats?.volume?.week ?? 0;

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const currentWeekStart = format(weekStart, "yyyy-MM-dd");
  const currentWeekLabel = format(weekStart, "MMMM d");

  const handleGenerate = async () => {
    try {
      const created = await generateStory.mutateAsync({
        weekStartDate: currentWeekStart,
        narrativeStyle: style,
      });
      setGenOpen(false);
      triggerHaptic("success");
      toast.success("Your weekly story is ready.");
      router.push(`/stories/${created.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not weave your story right now.");
    }
  };

  if (isLoading) {
    return (
      <div className="p-5 sm:p-6 md:p-8 lg:p-10 max-w-3xl w-full mx-auto">
        <CardListSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-3xl w-full mx-auto">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Your Stories
          </h2>
          <p className="text-xs text-muted-foreground">
            Weekly reflections woven from your own words.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setGenOpen(true)}
          className="rounded-full bg-[#4A5B7C] hover:bg-[#3A4A68] text-white text-xs h-11 gap-1.5 px-4 shrink-0"
        >
          <PenLine aria-hidden="true" className="w-3.5 h-3.5" />
          Weave Story
        </Button>
      </div>

      {!latest ? (
        <div className="rounded-3xl border border-border bg-card p-7 flex flex-col items-center text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#4A5B7C]/15 to-[#B8A9C9]/25 flex items-center justify-center">
            <BookOpen className="w-7 h-7 text-[#4A5B7C] dark:text-[#8FA1C4]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-lg font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
              Your first story awaits
            </h3>
            <p className="text-xs text-muted-foreground max-w-[260px] leading-relaxed">
              Write at least 2 entries in a week and MindWeave will transform them into a gentle narrative.
            </p>
          </div>
          <div className="w-full flex flex-col gap-1.5 pt-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>This week&apos;s entries</span>
              <span>{Math.min(weeklyEntriesCount, 2)} of 2</span>
            </div>
            <Progress value={Math.min(100, (weeklyEntriesCount / 2) * 100)} />
          </div>
          <Button
            onClick={() => setGenOpen(true)}
            className="rounded-full bg-[#4A5B7C] hover:bg-[#3A4A68] text-white text-xs h-11 px-6 mt-1"
          >
            Weave Weekly Story
          </Button>
        </div>
      ) : (
        <>
          <StoryCard story={latest} featured />

          <div className="rounded-2xl border border-border bg-card p-4">
            <EmotionalJourney
              points={latest.emotionalJourney as EmotionalJourneyPoint[] | null}
            />
          </div>

          {latest.keyThemes && latest.keyThemes.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Key Themes
              </span>
              <div className="flex flex-wrap gap-2">
                {latest.keyThemes.map((theme) => (
                  <Badge
                    key={theme}
                    variant="secondary"
                    className="rounded-full px-3 py-1 text-xs font-normal"
                  >
                    {theme}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {archive.length > 0 && (
            <section className="flex flex-col gap-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Previous Stories
              </h3>
              <div className="flex flex-col gap-2.5">
                {archive.map((story) => (
                  <StoryCard key={story.id} story={story} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <Dialog open={genOpen} onOpenChange={setGenOpen}>
        <DialogContent className="rounded-2xl sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg">
              Weave This Week&apos;s Story
            </DialogTitle>
            <DialogDescription className="text-xs">
              Choose a voice for the week of {currentWeekLabel}.
            </DialogDescription>
          </DialogHeader>
          <StoryStylePicker value={style} onChange={setStyle} />
          <Button
            onClick={handleGenerate}
            disabled={generateStory.isPending}
            className="w-full rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-10 gap-2 mt-2"
          >
            {generateStory.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Weave Story
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
