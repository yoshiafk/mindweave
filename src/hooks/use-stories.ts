"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { WeeklyStoryDetail, WeeklyStorySummary } from "@/types";
import type { GenerateStoryInput } from "@/lib/validators/story";

interface StoriesResponse {
  success: boolean;
  data: WeeklyStorySummary[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function useStories(page = 1, limit = 10) {
  return useQuery<StoriesResponse>({
    queryKey: ["stories", page, limit],
    queryFn: async () => {
      const res = await fetch(`/api/stories?page=${page}&limit=${limit}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load stories");
      return data;
    },
  });
}

export function useStory(id?: number) {
  return useQuery<WeeklyStoryDetail | null>({
    queryKey: ["story", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await fetch(`/api/stories/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load story");
      return data.data;
    },
    enabled: !!id,
  });
}

export function useGenerateStory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: GenerateStoryInput) => {
      const res = await fetch("/api/stories/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to generate story");
      return data.data as WeeklyStoryDetail;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      queryClient.invalidateQueries({ queryKey: ["milestones"] });
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/stories/${id}/favorite`, {
        method: "PUT",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update favorite");
      return data.data as { id: number; isFavorited: boolean };
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      queryClient.invalidateQueries({ queryKey: ["story", updated.id] });
    },
  });
}
