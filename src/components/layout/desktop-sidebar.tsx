"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { Shield } from "lucide-react";
import { bottomNavItems } from "@/config/nav";
import { MindWeaveLogo } from "@/components/brand/mindweave-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

export function DesktopSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const today = format(new Date(), "EEEE, MMM d");

  const tier = session?.user?.subscriptionTier;
  const isMaster = session?.user?.role === "master";
  const initial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <aside className="hidden md:flex md:flex-col w-60 lg:w-64 shrink-0 border-r border-border/80 bg-[#F4F1E8] dark:bg-[#161618] h-dvh sticky top-0 p-5 justify-between">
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
                    ? "bg-[#4A5B7C]/12 dark:bg-[#8FA1C4]/15 text-[#3E4F6E] dark:text-[#8FA1C4] font-semibold"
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
                  ? "text-[#3E4F6E] dark:text-[#8FA1C4] font-semibold"
                  : "text-muted-foreground hover:text-foreground font-medium"
              )}
            >
              <Shield aria-hidden="true" className="w-[18px] h-[18px] shrink-0 stroke-[1.8]" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="flex items-center justify-between gap-2 pt-4 border-t border-border/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-[#EAE7DF] dark:bg-neutral-800 border border-[#DEDBD2] dark:border-neutral-700 flex items-center justify-center text-xs font-semibold text-foreground shrink-0"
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
    </aside>
  );
}
