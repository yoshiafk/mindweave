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
      className="md:hidden sticky bottom-0 h-16 border-t border-[#EBE8E0]/60 dark:border-neutral-800 bg-[#FBF9F4]/95 dark:bg-[#181818]/95 backdrop-blur-md flex items-center justify-around px-2 z-30 pb-safe-bottom"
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
                ? "text-[#3E4F6E] dark:text-[#8FA1C4]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-[#3E4F6E] dark:bg-[#8FA1C4] rounded-full"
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
