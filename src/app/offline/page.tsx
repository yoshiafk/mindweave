"use client";

import React from "react";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";

export default function OfflinePage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center text-center p-6 gap-5 bg-background text-foreground">
      <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center">
        <WifiOff aria-hidden="true" className="w-7 h-7 text-[#4A5B7C] dark:text-[#8FA1C4]" />
      </div>

      <div className="flex flex-col items-center gap-2">
        <MindWeaveMark size="sm" />
        <h1 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          You are offline right now
        </h1>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          Your saved writing stays private and safe. Reconnect to open your journal and reflections.
        </p>
      </div>

      <Button
        onClick={() => window.location.reload()}
        className="rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-11 px-6 text-sm"
      >
        Try Again
      </Button>
    </main>
  );
}
