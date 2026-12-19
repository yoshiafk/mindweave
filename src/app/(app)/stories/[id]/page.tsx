"use client";

import React, { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useStory } from "@/hooks/use-stories";
import { StoryReader } from "@/components/stories/story-reader";
import { PageSkeleton } from "@/components/shared/loading-skeleton";
import { Button } from "@/components/ui/button";

export default function SingleStoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const storyId = parseInt(id, 10);
  const { data: story, isLoading, isError, error } = useStory(storyId);

  if (isLoading) return <PageSkeleton />;

  if (isError || !story) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
        <p className="text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Story not found."}
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/stories" />}
          variant="outline"
          className="rounded-full text-xs gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Stories
        </Button>
      </div>
    );
  }

  return <StoryReader story={story} />;
}
