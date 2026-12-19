"use client";

import React from "react";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";

export default function OfflinePage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center text-center p-6 gap-5 bg-background text-foreground">
      <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center">
        <WifiOff aria-hidden="true" className="w-7 h-7 text-brand" />
      </div>

      <div className="flex flex-col items-center gap-2">
        <MindWeaveMark size="sm" />
        <h1 className="text-2xl font-bold font-serif text-brand">
          You are offline right now
        </h1>
        <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
          Your saved writing stays private and safe. Reconnect to open your journal and reflections.
        </p>
      </div>

      <Button
        onClick={() => window.location.reload()}
        className="rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground h-11 px-6 text-sm"
      >
        Try Again
      </Button>
    </main>
  );
}
