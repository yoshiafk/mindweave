"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { EyeOff, Shield, Wind } from "lucide-react";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";
import { usePrivacyLock } from "@/components/layout/privacy-lock-provider";

export function AppHeader() {
  const { data: session } = useSession();
  const { openCalmReset, toggleScreenHide } = usePrivacyLock();
  const today = format(new Date(), "EEEE, MMM d");

  const tier = session?.user?.subscriptionTier;
  const isMaster = session?.user?.role === "master";

  return (
    <header className="md:hidden sticky top-0 h-14 border-b border-border bg-background/95 backdrop-blur-sm px-4 flex items-center justify-between z-30">
      <div className="flex items-center gap-2.5">
        <MindWeaveMark size="sm" />
        <div className="flex flex-col">
          <span className="text-lg font-bold font-serif text-brand leading-tight">
            MindWeave
          </span>
          <span className="text-[11px] text-muted-foreground font-sans tracking-wide">
            {today}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        {tier && tier !== "free" && (
          <span className="text-[10px] font-semibold bg-warning/12 text-warning px-2 py-0.5 rounded-md border border-warning/25 mr-1">
            {tier.toUpperCase()}
          </span>
        )}
        <button
          type="button"
          onClick={() => openCalmReset("breathe")}
          aria-label="Calm Reset & Support"
          className="min-h-11 min-w-11 flex items-center justify-center rounded-xl text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors"
        >
          <Wind aria-hidden="true" className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={toggleScreenHide}
          aria-label="Hide screen"
          className="min-h-11 min-w-11 flex items-center justify-center rounded-xl text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors"
        >
          <EyeOff aria-hidden="true" className="w-4 h-4" />
        </button>
        {isMaster && (
          <Link
            href="/admin"
            aria-label="Admin Console"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-xl text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors"
          >
            <Shield aria-hidden="true" className="w-4 h-4" />
          </Link>
        )}
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-xs font-semibold text-foreground ml-1"
        >
          {session?.user?.name ? session.user.name.charAt(0).toUpperCase() : "U"}
        </div>
      </div>
    </header>
  );
}
