"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TagCloudProps {
  tags: { name: string; count: number }[];
}

export function TagCloud({ tags }: TagCloudProps) {
  if (tags.length === 0) return null;

  const maxCount = Math.max(...tags.map((t) => t.count), 1);

  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-3">
      <h3 className="text-sm font-semibold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
        Common Themes
      </h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => {
          const prominent = tag.count / maxCount >= 0.65;
          return (
            <Badge
              key={tag.name}
              variant={prominent ? "default" : "secondary"}
              className="rounded-full px-3 py-1 text-xs font-normal gap-1.5"
            >
              #{tag.name}
              <span className="opacity-70 text-[10px]">{tag.count}</span>
            </Badge>
          );
        })}
      </div>
    </Card>
  );
}
