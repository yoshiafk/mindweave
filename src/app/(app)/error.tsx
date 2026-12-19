"use client";

import React from "react";
import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
      <h2 className="text-lg font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
        Could not open this space
      </h2>
      <p className="text-xs text-muted-foreground max-w-xs">
        Your entries are safe. Give it another try in a moment.
      </p>
      <Button size="sm" variant="outline" onClick={reset} className="rounded-full text-xs">
        Try Again
      </Button>
    </div>
  );
}
