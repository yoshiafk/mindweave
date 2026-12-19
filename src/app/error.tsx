"use client";

import React from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center text-center p-6 gap-4 bg-background">
      <h1 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
        We hit a quiet bump
      </h1>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
        Something didn&apos;t load properly. Your saved journal entries are completely safe.
      </p>
      <Button
        onClick={reset}
        className="rounded-full bg-[#4A5B7C] hover:bg-[#3A4A68] text-white text-xs px-6 h-10"
      >
        Try Again
      </Button>
    </main>
  );
}
