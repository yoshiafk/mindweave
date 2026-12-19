"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";

export function AppHeader() {
  const { data: session } = useSession();
  const today = format(new Date(), "EEEE, MMM d");

  const tier = session?.user?.subscriptionTier;

  return (
    <header className="md:hidden sticky top-0 h-14 border-b border-[#EBE8E0]/60 dark:border-neutral-800 bg-[#FBF9F4]/95 dark:bg-[#181818]/95 backdrop-blur-sm px-4 flex items-center justify-between z-30">
      <div className="flex items-center gap-2.5">
        <MindWeaveMark size="sm" />
        <div className="flex flex-col">
          <span className="text-lg font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4] leading-tight">
            MindWeave
          </span>
          <span className="text-[11px] text-muted-foreground font-sans tracking-wide">
            {today}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {tier && tier !== "free" && (
          <span className="text-[10px] font-semibold bg-[#94602B]/10 dark:bg-[#E2B887]/15 text-[#94602B] dark:text-[#E2B887] px-2.5 py-0.5 rounded-md border border-[#94602B]/25 dark:border-[#E2B887]/25">
            {tier.toUpperCase()}
          </span>
        )}
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-[#EAE7DF] dark:bg-neutral-800 border border-[#DEDBD2] dark:border-neutral-700 flex items-center justify-center text-xs font-semibold text-foreground"
        >
          {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"}
        </div>
      </div>
    </header>
  );
}
