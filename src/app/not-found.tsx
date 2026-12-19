import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center text-center p-6 gap-4 bg-background">
      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">404</p>
      <h1 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
        This page wandered off quietly
      </h1>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
        We couldn&apos;t find the space you were looking for, but your journal is right where you left it.
      </p>
      <Button
        nativeButton={false}
        render={<Link href="/" />}
        className="rounded-full bg-[#4A5B7C] hover:bg-[#3A4A68] text-white text-xs px-6 h-10 mt-1"
      >
        Return Home
      </Button>
    </main>
  );
}
