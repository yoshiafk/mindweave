import React, { useId } from "react";
import { cn } from "@/lib/utils";

const MARK_SIZES = {
  xs: "w-5 h-5",
  sm: "w-7 h-7",
  md: "w-9 h-9",
  lg: "w-12 h-12",
} as const;

const WORDMARK_SIZES = {
  sm: "text-lg sm:text-xl",
  md: "text-xl sm:text-2xl",
  lg: "text-3xl",
} as const;

export type MindWeaveMarkSize = keyof typeof MARK_SIZES;

interface MindWeaveMarkProps {
  size?: MindWeaveMarkSize;
  className?: string;
}

/**
 * Official MindWeave "Woven Ribbon M" mark.
 * Decorative by default (aria-hidden) because it pairs with visible text or accessible link labels.
 */
export function MindWeaveMark({ size = "sm", className }: MindWeaveMarkProps) {
  const maskId = `mw-weave-${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(MARK_SIZES[size], "shrink-0", className)}
    >
      <defs>
        {/* Mask knocks out clean gaps around the lavender wave where it crosses over the M stems */}
        <mask id={maskId}>
          <rect x="0" y="0" width="40" height="40" fill="white" />
          <path
            d="M5.5 24 C10.5 19.2 14.8 25.4 20 22"
            stroke="black"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M27.8 21.8 C30.4 23.1 32.4 22.1 34.5 20"
            stroke="black"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
        </mask>
      </defs>

      {/* Primary twilight ribbon forming M / open journal spread */}
      <path
        d="M8.5 30.5 V15 C8.5 11.2 13.2 9.8 16 12.6 L20 16.8 L24 12.6 C26.8 9.8 31.5 11.2 31.5 15 V30.5"
        mask={`url(#${maskId})`}
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-[#4A5B7C] dark:text-[#8FA1C4]"
      />

      {/* Interlaced soft lavender weaving thread */}
      <path
        d="M5.5 24 C10.5 19.2 14.8 25.4 20 22 C25.2 18.6 29.5 24.8 34.5 20"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="text-[#9E8CB5] dark:text-[#C4B5D6]"
      />
    </svg>
  );
}

interface MindWeaveLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function MindWeaveLogo({ size = "sm", className }: MindWeaveLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 shrink-0", className)}>
      <MindWeaveMark size={size} />
      <span
        className={cn(
          "font-serif font-bold tracking-tight text-[#4A5B7C] dark:text-[#8FA1C4] leading-none",
          WORDMARK_SIZES[size]
        )}
      >
        MindWeave
      </span>
    </span>
  );
}
