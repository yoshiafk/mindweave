"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { bottomNavItems } from "@/config/nav";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="md:hidden sticky bottom-0 h-16 border-t border-border/60 dark:border-neutral-800 bg-background/95 backdrop-blur-md flex items-center justify-around px-2 z-30 pb-safe-bottom"
    >
      {bottomNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={() => triggerHaptic("light")}
            className={cn(
              "flex flex-col items-center justify-center flex-1 min-h-11 h-full py-1 text-[11px] font-medium transition-all duration-150 active:scale-95 touch-manipulation relative group",
              isActive
                ? "text-brand"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-primary dark:bg-brand rounded-full"
              />
            )}

            <Icon
              aria-hidden="true"
              className={cn(
                "w-5 h-5 mb-1",
                isActive ? "stroke-[2.2]" : "stroke-[1.8]"
              )}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
