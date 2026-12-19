"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TimelineView } from "@/components/insights/timeline-view";

export default function TimelinePage() {
  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-5xl w-full mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href="/insights"
          className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          aria-label="Back to reflections"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Memory Calendar
          </h2>
          <p className="text-xs text-muted-foreground">
            Tap any marked day to revisit your words.
          </p>
        </div>
      </div>

      <TimelineView />
    </div>
  );
}
