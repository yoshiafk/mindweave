import React from "react";
import { cn } from "@/lib/utils";
import { AnimatedIllustration } from "@/components/marketing/animated-illustration";

export type IllustrationName =
  | "hero-reading"
  | "story-reading"
  | "patterns-strolling"
  | "privacy-meditating";

interface ThemedIllustrationProps {
  name: IllustrationName;
  alt: string;
  priority?: boolean;
  animated?: boolean;
  className?: string;
}

/**
 * Renders locally hosted, brand-tinted Open Doodles (CC0) SVGs with native light/dark parity
 * and explicit intrinsic dimensions to prevent layout shift.
 */
export function ThemedIllustration({
  name,
  alt,
  priority = false,
  animated = true,
  className,
}: ThemedIllustrationProps) {
  if (animated) {
    return (
      <AnimatedIllustration
        name={name}
        alt={alt}
        priority={priority}
        className={className}
      />
    );
  }

  const sharedProps = {
    width: 1024,
    height: 768,
    ...(alt === "" ? { "aria-hidden": true as const } : {}),
    ...(priority
      ? { fetchPriority: "high" as const }
      : { loading: "lazy" as const, decoding: "async" as const }),
  };

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...sharedProps}
        alt={alt}
        src={`/illustrations/${name}-light.svg`}
        className={cn("block dark:hidden w-full h-auto select-none", className)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...sharedProps}
        alt={alt}
        src={`/illustrations/${name}-dark.svg`}
        className={cn("hidden dark:block w-full h-auto select-none", className)}
      />
    </>
  );
}
