"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { format } from "date-fns";
import { EyeOff, Loader2, Lock, LogOut, Shield, Wind } from "lucide-react";
import { bottomNavItems } from "@/config/nav";
import { MindWeaveLogo } from "@/components/brand/mindweave-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  clearPinUnlockSession,
  usePrivacyLock,
} from "@/components/layout/privacy-lock-provider";
import { cn } from "@/lib/utils";

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { hasPinLock, lockNow, toggleScreenHide, openCalmReset } = usePrivacyLock();
  const [signingOut, setSigningOut] = useState(false);
  const today = format(new Date(), "EEEE, MMM d");

  const tier = session?.user?.subscriptionTier;
  const isMaster = session?.user?.role === "master";
  const initial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : "U";

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      clearPinUnlockSession();
      await signOut({ redirect: false });
      router.push("/login");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <aside className="hidden md:flex md:flex-col w-60 lg:w-64 shrink-0 border-r border-border/80 bg-surface-sunken h-dvh sticky top-0 p-5 justify-between">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-1.5 px-1">
          <Link
            href="/journal"
            className="min-h-11 inline-flex items-center hover:opacity-85 transition-opacity"
          >
            <MindWeaveLogo size="sm" />
          </Link>
          <span className="text-xs text-muted-foreground tracking-wide">
            {today}
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1.5">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "min-h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm transition-colors",
                  isActive
                    ? "bg-brand-soft text-brand font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 font-medium"
                )}
              >
                <Icon
                  aria-hidden="true"
                  className={cn("w-[18px] h-[18px] shrink-0", isActive ? "stroke-[2.2]" : "stroke-[1.8]")}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isMaster && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
              className={cn(
                "min-h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm transition-colors mt-2 border-t border-border/60 pt-3",
                pathname.startsWith("/admin")
                  ? "text-brand font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium"
              )}
            >
              <Shield aria-hidden="true" className="w-[18px] h-[18px] shrink-0 stroke-[1.8]" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5 pt-4 border-t border-border/70">
        <div className="flex flex-col gap-1 pb-2 border-b border-border/60">
          <button
            type="button"
            onClick={() => openCalmReset("breathe")}
            className="min-h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Wind aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>Calm Reset</span>
          </button>
          <button
            type="button"
            onClick={toggleScreenHide}
            className="min-h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <EyeOff aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>Hide Screen</span>
          </button>
          {hasPinLock && (
            <button
              type="button"
              onClick={lockNow}
              className="min-h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Lock aria-hidden="true" className="w-4 h-4 shrink-0" />
              <span>Lock Journal</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              aria-hidden="true"
              className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-xs font-semibold text-foreground shrink-0"
            >
              {initial}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-foreground truncate">
                {session?.user?.name || "Writer"}
              </span>
              <span className="text-[11px] text-muted-foreground capitalize truncate">
                {tier || "free"} plan
              </span>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="min-h-10 px-3 rounded-xl flex items-center gap-2.5 text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
        >
          {signingOut ? (
            <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <LogOut aria-hidden="true" className="w-4 h-4 shrink-0" />
          )}
          <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </aside>
  );
}
