"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { IllustrationName } from "@/components/marketing/themed-illustration";

interface AnimatedIllustrationProps {
  name: IllustrationName;
  alt: string;
  priority?: boolean;
  className?: string;
}

interface DualThemeImageProps {
  name: IllustrationName;
  alt: string;
  priority: boolean;
  decorative?: boolean;
  className?: string;
}

function DualThemeImage({
  name,
  alt,
  priority,
  decorative = false,
  className,
}: DualThemeImageProps) {
  const effectiveAlt = decorative ? "" : alt;
  const isHidden = decorative || alt === "";
  const sharedProps = {
    width: 1024,
    height: 768,
    ...(isHidden ? { "aria-hidden": true as const } : {}),
    ...(priority
      ? { fetchPriority: "high" as const }
      : { loading: "lazy" as const, decoding: "async" as const }),
  };

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...sharedProps}
        alt={effectiveAlt}
        src={`/illustrations/${name}-light.svg`}
        className={cn("block dark:hidden w-full h-auto select-none", className)}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...sharedProps}
        alt={effectiveAlt}
        src={`/illustrations/${name}-dark.svg`}
        className={cn("hidden dark:block w-full h-auto select-none", className)}
      />
    </>
  );
}

// Clip polygons derived from exact 1024x768 Open Doodles subpath bounds
const HERO_BODY_CLIP =
  "polygon(0% 0%, 68.5% 0%, 68.5% 62.2%, 100% 62.2%, 100% 100%, 0% 100%)";
const HERO_PLANT_CLIP = "polygon(68.5% 0%, 100% 0%, 100% 62.2%, 68.5% 62.2%)";

const STORY_STACK_CLIP = "polygon(65.1% 65%, 100% 65%, 100% 100%, 65.1% 100%)";
const STORY_READER_CLIP =
  "polygon(0% 0%, 100% 0%, 100% 65%, 65.1% 65%, 65.1% 100%, 0% 100%)";

const STEAM_WISPS = [
  { d: "M554 598 C547 582 560 568 552 552", delay: 0 },
  { d: "M575 595 C568 577 584 561 575 544", delay: 1.1 },
  { d: "M596 599 C590 583 603 569 595 554", delay: 2.2 },
];

const GROUND_DASHES = [
  { x1: 210, x2: 295, y: 752, delay: 0, width: 4 },
  { x1: 420, x2: 472, y: 755, delay: 0.55, width: 3.5 },
  { x1: 635, x2: 735, y: 751, delay: 1.1, width: 4 },
  { x1: 790, x2: 830, y: 756, delay: 1.65, width: 3 },
];

const GROUND_PEBBLES = [
  { cx: 340, cy: 757, r: 4.5, delay: 0.25 },
  { cx: 560, cy: 750, r: 3.5, delay: 0.9 },
  { cx: 760, cy: 758, r: 4, delay: 1.45 },
];

function HeroReadingScene({
  alt,
  priority,
  active,
  hovered,
}: {
  alt: string;
  priority: boolean;
  active: boolean;
  hovered: boolean;
}) {
  return (
    <>
      {/* Main layer: reader, pillow, book, teacup, and grounded plant pot */}
      <motion.div
        className="absolute inset-0"
        style={{ clipPath: HERO_BODY_CLIP, transformOrigin: "38% 82%" }}
        animate={
          active
            ? {
                y: hovered ? [0, -3.5, 0] : [0, -2.5, 0],
                rotate: hovered ? [0, -0.7, 0.35, 0] : [0, -0.45, 0.25, 0],
              }
            : { y: 0, rotate: 0 }
        }
        transition={
          active
            ? { duration: hovered ? 4 : 5.2, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.4, ease: "easeOut" }
        }
      >
        <DualThemeImage name="hero-reading" alt={alt} priority={priority} />
      </motion.div>

      {/* Clipped snake-plant leaves swaying naturally from the pot rim */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: HERO_PLANT_CLIP, transformOrigin: "84% 62.2%" }}
        animate={
          active
            ? {
                rotate: hovered
                  ? [-3.4, 3.8, -2.6, 3.2, -3.4]
                  : [-1.8, 2.3, -1.4, 1.9, -1.8],
                skewX: hovered
                  ? [-1.5, 1.6, -1.2, 1.3, -1.5]
                  : [-0.7, 0.9, -0.6, 0.8, -0.7],
              }
            : { rotate: 0, skewX: 0 }
        }
        transition={
          active
            ? {
                duration: hovered ? 3.2 : 5.4,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : { duration: 0.5, ease: "easeOut" }
        }
      >
        <DualThemeImage
          name="hero-reading"
          alt=""
          priority={priority}
          decorative
        />
      </motion.div>

      {/* Synchronized hand-drawn tea steam & quiet reading shimmer */}
      <svg
        viewBox="0 0 1024 768"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        {STEAM_WISPS.map((wisp, idx) => (
          <motion.path
            key={idx}
            d={wisp.d}
            stroke="var(--ink)"
            strokeWidth={3.8}
            strokeLinecap="round"
            initial={{ opacity: 0, y: 0, x: 0 }}
            animate={
              active
                ? {
                    y: hovered ? [0, -74] : [0, -58],
                    x: [0, idx % 2 === 0 ? 7 : -7, idx % 2 === 0 ? -4 : 5, 2],
                    opacity: hovered ? [0, 0.62, 0.45, 0] : [0, 0.45, 0.32, 0],
                  }
                : { opacity: 0, y: 0, x: 0 }
            }
            transition={
              active
                ? {
                    duration: hovered ? 2.6 : 3.4,
                    delay: wisp.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.3 }
            }
          />
        ))}

        {/* Subtle page-turn flick just above the open book */}
        <motion.path
          d="M482 256 Q518 230 552 248"
          stroke="var(--ink)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            active
              ? {
                  pathLength: [0, 1, 1],
                  opacity: hovered ? [0, 0.68, 0] : [0, 0.45, 0],
                  y: [4, -6, -12],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.4 : 3.2,
                  repeat: Infinity,
                  repeatDelay: hovered ? 1.2 : 2.2,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
      </svg>
    </>
  );
}

function StoryReadingScene({
  alt,
  priority,
  active,
  hovered,
}: {
  alt: string;
  priority: boolean;
  active: boolean;
  hovered: boolean;
}) {
  return (
    <>
      {/* Grounded floor book stack stays anchored */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: STORY_STACK_CLIP }}
        aria-hidden="true"
      >
        <DualThemeImage
          name="story-reading"
          alt=""
          priority={priority}
          decorative
        />
      </div>

      {/* Seated reader and chair sway gently */}
      <motion.div
        className="absolute inset-0"
        style={{ clipPath: STORY_READER_CLIP, transformOrigin: "48% 92%" }}
        animate={
          active
            ? {
                rotate: hovered ? [0, -1.4, 0.8, 0] : [0, -0.75, 0.45, 0],
                y: hovered ? [0, -4, 0] : [0, -3, 0],
              }
            : { rotate: 0, y: 0 }
        }
        transition={
          active
            ? { duration: hovered ? 3.6 : 5, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.4, ease: "easeOut" }
        }
      >
        <DualThemeImage name="story-reading" alt={alt} priority={priority} />
      </motion.div>

      {/* Rising page-turn arc & woven story ribbons */}
      <svg
        viewBox="0 0 1024 768"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        {/* Soft page flip arc over the open book */}
        <motion.path
          d="M652 214 Q618 178 582 204"
          stroke="var(--ink)"
          strokeWidth={4.2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            active
              ? {
                  pathLength: [0, 1, 1],
                  opacity: hovered ? [0, 0.72, 0] : [0, 0.52, 0],
                  y: [4, -4, -10],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.1 : 2.8,
                  repeat: Infinity,
                  repeatDelay: hovered ? 1.0 : 1.8,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />

        {/* Intertwining botanical sage ribbon lifting out of the book */}
        <motion.path
          d="M624 202 C658 158 696 176 728 134 C748 108 776 112 802 92"
          stroke="var(--brand)"
          strokeWidth={5}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            active
              ? {
                  pathLength: [0, 0.9, 1],
                  pathOffset: [0, 0.1, 0.45],
                  opacity: hovered ? [0, 0.85, 0] : [0, 0.58, 0],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.8 : 4,
                  repeat: Infinity,
                  repeatDelay: hovered ? 0.5 : 1.1,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />

        {/* Companion ink thread weaving with the sage ribbon */}
        <motion.path
          d="M636 208 C674 196 688 148 730 150 C760 152 778 122 814 114"
          stroke="var(--ink)"
          strokeWidth={3.2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            active
              ? {
                  pathLength: [0, 0.85, 1],
                  pathOffset: [0, 0.12, 0.45],
                  opacity: hovered ? [0, 0.55, 0] : [0, 0.36, 0],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.8 : 4,
                  delay: 0.35,
                  repeat: Infinity,
                  repeatDelay: hovered ? 0.5 : 1.1,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />

        {/* Quiet drifting ink story dashes */}
        <motion.path
          d="M706 106 L726 98"
          stroke="var(--ink)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ opacity: 0, y: 8 }}
          animate={
            active
              ? { opacity: [0, 0.48, 0], y: [10, -14], x: [0, 10] }
              : { opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.4 : 3.4,
                  delay: 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
        <motion.path
          d="M768 176 L790 168"
          stroke="var(--brand)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ opacity: 0, y: 8 }}
          animate={
            active
              ? { opacity: [0, 0.55, 0], y: [8, -16], x: [0, 14] }
              : { opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: hovered ? 2.2 : 3.2,
                  delay: 1.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
      </svg>
    </>
  );
}

function PatternsStrollingScene({
  alt,
  priority,
  active,
  hovered,
}: {
  alt: string;
  priority: boolean;
  active: boolean;
  hovered: boolean;
}) {
  const cadence = hovered ? 1.55 : 2.2;

  return (
    <>
      {/* Striding character with natural walking cadence */}
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: "55% 92%" }}
        animate={
          active
            ? {
                y: hovered ? [0, -14, 0, -11, 0] : [0, -9, 0, -7, 0],
                x: hovered ? [-8, 6, -8] : [-5, 4, -5],
                rotate: hovered ? [-1.8, 2.0, -1.8] : [-1.1, 1.3, -1.1],
              }
            : { y: 0, x: 0, rotate: 0 }
        }
        transition={
          active
            ? { duration: cadence, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.35, ease: "easeOut" }
        }
      >
        <DualThemeImage name="patterns-strolling" alt={alt} priority={priority} />
      </motion.div>

      {/* Scrolling ground dashes, pebbles, and passing breeze lines */}
      <svg
        viewBox="0 0 1024 768"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        {GROUND_DASHES.map((dash, idx) => (
          <motion.line
            key={`dash-${idx}`}
            x1={dash.x1}
            y1={dash.y}
            x2={dash.x2}
            y2={dash.y}
            stroke="var(--ink)"
            strokeWidth={dash.width}
            strokeLinecap="round"
            initial={{ x: 0, opacity: 0 }}
            animate={
              active
                ? {
                    x: [160, -180],
                    opacity: [0, hovered ? 0.56 : 0.42, hovered ? 0.56 : 0.42, 0],
                  }
                : { x: 0, opacity: 0 }
            }
            transition={
              active
                ? {
                    duration: cadence,
                    delay: dash.delay,
                    repeat: Infinity,
                    ease: "linear",
                  }
                : { duration: 0.25 }
            }
          />
        ))}

        {GROUND_PEBBLES.map((pebble, idx) => (
          <motion.ellipse
            key={`pebble-${idx}`}
            cx={pebble.cx}
            cy={pebble.cy}
            rx={pebble.r * 1.35}
            ry={pebble.r * 0.7}
            fill="var(--brand)"
            initial={{ x: 0, opacity: 0 }}
            animate={
              active
                ? {
                    x: [155, -175],
                    opacity: [0, hovered ? 0.62 : 0.44, hovered ? 0.62 : 0.44, 0],
                  }
                : { x: 0, opacity: 0 }
            }
            transition={
              active
                ? {
                    duration: cadence,
                    delay: pebble.delay,
                    repeat: Infinity,
                    ease: "linear",
                  }
                : { duration: 0.25 }
            }
          />
        ))}

        {/* Forward breeze swoosh near outstretched front arm */}
        <motion.path
          d="M748 92 C792 84 832 90 868 102"
          stroke="var(--brand)"
          strokeWidth={4.2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0, x: 24 }}
          animate={
            active
              ? {
                  pathLength: [0, 0.85, 0],
                  x: [28, -42],
                  opacity: [0, hovered ? 0.65 : 0.42, 0],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: cadence,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.25 }
          }
        />

        {/* Trailing motion arc behind back shoulder */}
        <motion.path
          d="M168 302 C202 292 232 294 264 306"
          stroke="var(--ink)"
          strokeWidth={3.8}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0, x: 20 }}
          animate={
            active
              ? {
                  pathLength: [0, 0.9, 0],
                  x: [22, -52],
                  opacity: [0, hovered ? 0.54 : 0.36, 0],
                }
              : { pathLength: 0, opacity: 0 }
          }
          transition={
            active
              ? {
                  duration: cadence,
                  delay: cadence * 0.45,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.25 }
          }
        />
      </svg>
    </>
  );
}

function PrivacyMeditatingScene({
  alt,
  priority,
  active,
  hovered,
}: {
  alt: string;
  priority: boolean;
  active: boolean;
  hovered: boolean;
}) {
  const breath = hovered ? 3.4 : 4.6;

  return (
    <>
      {/* Background breathing aura rings & inverse ground shadow */}
      <svg
        viewBox="0 0 1024 768"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <motion.circle
          cx={512}
          cy={365}
          r={190}
          stroke="var(--brand)"
          strokeWidth={3.5}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: 0.92, opacity: 0.14 }}
          animate={
            active
              ? {
                  scale: hovered ? [0.84, 1.14] : [0.88, 1.08],
                  opacity: [0, hovered ? 0.36 : 0.24, 0],
                }
              : { scale: 0.92, opacity: 0.1 }
          }
          transition={
            active
              ? { duration: breath, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
        />
        <motion.circle
          cx={512}
          cy={365}
          r={235}
          stroke="var(--brand)"
          strokeWidth={3}
          strokeDasharray="10 12"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scale: 0.9, opacity: 0.08 }}
          animate={
            active
              ? {
                  scale: hovered ? [0.86, 1.12] : [0.9, 1.07],
                  opacity: [0, hovered ? 0.28 : 0.18, 0],
                }
              : { scale: 0.9, opacity: 0.06 }
          }
          transition={
            active
              ? {
                  duration: breath,
                  delay: breath / 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
        <motion.ellipse
          cx={512}
          cy={738}
          rx={225}
          ry={14}
          fill="var(--ink)"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          initial={{ scaleX: 1, opacity: 0.09 }}
          animate={
            active
              ? {
                  scaleX: hovered ? [1, 0.78, 1] : [1, 0.84, 1],
                  opacity: hovered ? [0.12, 0.04, 0.12] : [0.1, 0.045, 0.1],
                }
              : { scaleX: 1, opacity: 0.08 }
          }
          transition={
            active
              ? { duration: breath, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
        />
      </svg>

      {/* Levitating meditator figure */}
      <motion.div
        className="relative w-full h-full"
        style={{ transformOrigin: "50% 50%" }}
        animate={
          active
            ? {
                y: hovered ? [0, -22, 0] : [0, -14, 0],
                rotate: [0, -0.5, 0.5, 0],
              }
            : { y: 0, rotate: 0 }
        }
        transition={
          active
            ? { duration: breath, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.4, ease: "easeOut" }
        }
      >
        <DualThemeImage name="privacy-meditating" alt={alt} priority={priority} />
      </motion.div>

      {/* Subtle mudra breath sparks pulsing beside the raised hands */}
      <svg
        viewBox="0 0 1024 768"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <motion.path
          d="M158 272 C142 292 142 320 158 340"
          stroke="var(--brand)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ opacity: 0, scale: 0.9 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={
            active
              ? {
                  opacity: [0, hovered ? 0.65 : 0.42, 0],
                  scale: [0.9, 1.08, 0.95],
                  x: [4, -6, -12],
                }
              : { opacity: 0 }
          }
          transition={
            active
              ? { duration: breath, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
        />
        <motion.path
          d="M866 272 C882 292 882 320 866 340"
          stroke="var(--brand)"
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ opacity: 0, scale: 0.9 }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={
            active
              ? {
                  opacity: [0, hovered ? 0.65 : 0.42, 0],
                  scale: [0.9, 1.08, 0.95],
                  x: [-4, 6, 12],
                }
              : { opacity: 0 }
          }
          transition={
            active
              ? { duration: breath, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
        />
      </svg>
    </>
  );
}

/**
 * Renders locally hosted Open Doodles (CC0) scenes with layered part motion and
 * synchronized hand-drawn SVG overlays that pause off-screen and respect reduced motion.
 */
export function AnimatedIllustration({
  name,
  alt,
  priority = false,
  className,
}: AnimatedIllustrationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(containerRef, { amount: 0.15 });
  const [isHovered, setIsHovered] = useState(false);

  if (prefersReducedMotion) {
    return (
      <div className={cn("relative w-full aspect-[4/3] select-none", className)}>
        <DualThemeImage name={name} alt={alt} priority={priority} />
      </div>
    );
  }

  const active = isInView;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative w-full aspect-[4/3] select-none overflow-hidden",
        className
      )}
    >
      {name === "hero-reading" && (
        <HeroReadingScene
          alt={alt}
          priority={priority}
          active={active}
          hovered={isHovered}
        />
      )}
      {name === "story-reading" && (
        <StoryReadingScene
          alt={alt}
          priority={priority}
          active={active}
          hovered={isHovered}
        />
      )}
      {name === "patterns-strolling" && (
        <PatternsStrollingScene
          alt={alt}
          priority={priority}
          active={active}
          hovered={isHovered}
        />
      )}
      {name === "privacy-meditating" && (
        <PrivacyMeditatingScene
          alt={alt}
          priority={priority}
          active={active}
          hovered={isHovered}
        />
      )}
    </div>
  );
}
