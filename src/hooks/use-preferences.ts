"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UserPreferencesData } from "@/types";
import type { UpdatePreferencesInput } from "@/lib/validators/preferences";

export function usePreferences() {
  return useQuery<UserPreferencesData>({
    queryKey: ["preferences"],
    queryFn: async () => {
      const res = await fetch("/api/preferences");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load preferences");
      }
      return data.data;
    },
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdatePreferencesInput) => {
      const res = await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update preferences");
      }
      return data.data as UserPreferencesData;
    },
    onMutate: async (newValues) => {
      await queryClient.cancelQueries({ queryKey: ["preferences"] });
      const previous = queryClient.getQueryData<UserPreferencesData>(["preferences"]);
      if (previous) {
        queryClient.setQueryData<UserPreferencesData>(["preferences"], {
          ...previous,
          ...newValues,
        });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["preferences"], context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["preferences"] });
    },
  });
}
