"use client";

import React from "react";
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from "framer-motion";
import { MOOD_CONFIG, type Mood } from "@/types";
import { cn } from "@/lib/utils";

const MOOD_SIZES = {
  xs: "w-4 h-4",
  sm: "w-5 h-5",
  md: "w-8 h-8",
  lg: "w-11 h-11",
} as const;

export type MoodIllustrationSize = keyof typeof MOOD_SIZES;

interface MoodIllustrationProps {
  mood: Mood;
  size?: MoodIllustrationSize;
  selected?: boolean;
  hovered?: boolean;
  animated?: boolean;
  className?: string;
}

const TRANSFORM_CENTER_STYLE: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
};

const INK_STROKE_CLASS = "stroke-[#2E3748] dark:stroke-[#E6E2D8]";
const INK_FILL_CLASS = "fill-[#2E3748] dark:fill-[#E6E2D8]";

type MotionState = "idle" | "hovered" | "selected";

function getHeadMotion(
  mood: Mood,
  state: MotionState
): { animate: TargetAndTransition; transition: Transition } {
  if (state === "idle") {
    return {
      animate: { x: 0, y: 0, rotate: 0, scale: 1 },
      transition: { duration: 0.28, ease: "easeOut" },
    };
  }

  const isSelected = state === "selected";

  switch (mood) {
    case "heavy":
      return {
        animate: isSelected
          ? { y: [0, 1.8, 0.5], rotate: [0, -3, -1] }
          : { y: [0, 1.2, 0.3], rotate: [0, -2, -0.5] },
        transition: { duration: isSelected ? 0.72 : 0.62, ease: "easeInOut" },
      };
    case "sad":
      return {
        animate: isSelected
          ? { rotate: [0, -5, -2], y: [0, 0.8, 0] }
          : { rotate: [0, -3.5, -1.2], y: [0, 0.5, 0] },
        transition: { duration: isSelected ? 0.65 : 0.58, ease: "easeInOut" },
      };
    case "okay":
      return {
        animate: isSelected
          ? { scale: [1, 1.045, 1] }
          : { scale: [1, 1.03, 1] },
        transition: { duration: isSelected ? 0.62 : 0.54, ease: "easeInOut" },
      };
    case "good":
      return {
        animate: isSelected
          ? { y: [0, -2.5, -0.8], rotate: [0, 3.5, 0] }
          : { y: [0, -1.8, -0.5], rotate: [0, 2.5, 0] },
        transition: { duration: isSelected ? 0.55 : 0.48, ease: "easeOut" },
      };
    case "great":
      return {
        animate: isSelected
          ? { y: [0, -3.5, -1], rotate: [0, -4, 4, 0] }
          : { y: [0, -2.4, -0.6], rotate: [0, -2.8, 2.8, 0] },
        transition: { duration: isSelected ? 0.65 : 0.58, ease: "easeOut" },
      };
  }
}

function renderStaticFeatures(mood: Mood, colorVar: string) {
  if (mood === "heavy") {
    return (
      <>
        <path
          d="M14.5 19.6 C16.3 18.2 18.2 17.8 19.8 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <path
          d="M32.5 19.6 C30.7 18.2 28.8 17.8 27.2 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <circle cx="17.8" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
        <circle cx="29.4" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
        <path
          d="M16.2 26.8 C15.2 28.6 15.2 30.2 16.4 30.5 C17.6 30.8 18.1 29.2 17.3 27.2 Z"
          fill={colorVar}
          fillOpacity={0.9}
          strokeWidth="1.3"
          className={INK_STROKE_CLASS}
        />
        <path
          d="M19.5 32.8 C21.8 29.6 25.8 29.6 28.2 32.6"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "sad") {
    return (
      <>
        <path
          d="M15.2 19 C16.9 18.2 18.4 17.8 19.6 17.7"
          strokeWidth="1.9"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <path
          d="M31.8 19 C30.1 18.2 28.6 17.8 27.4 17.7"
          strokeWidth="1.9"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <circle cx="18.1" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
        <circle cx="29.3" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
        <path
          d="M19.6 31.6 C22 29.4 25.6 29.4 28 31.4"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "okay") {
    return (
      <>
        <circle cx="18.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
        <circle cx="29.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
        <path
          d="M18.6 30.2 C21.8 29.6 25.6 30.4 28.8 29.9"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "good") {
    return (
      <>
        <circle cx="18.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
        <circle cx="29.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
        <path
          d="M18.2 28.4 C20.8 32.1 26.8 32.1 29.4 28.2"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  return (
    <>
      <path
        d="M14.8 22.8 C16.1 19.6 19.4 19.6 20.6 22.6"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
      <path
        d="M26.8 22.6 C28 19.6 31.3 19.6 32.6 22.8"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
      <path
        d="M13.2 26.6 L15.4 26.6"
        strokeWidth="1.8"
        strokeLinecap="round"
        stroke={colorVar}
        strokeOpacity={0.9}
      />
      <path
        d="M32 26.6 L34.2 26.6"
        strokeWidth="1.8"
        strokeLinecap="round"
        stroke={colorVar}
        strokeOpacity={0.9}
      />
      <path
        d="M17.8 28.4 C20.5 33 27 33 29.8 28.2"
        strokeWidth="2.3"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
    </>
  );
}

function renderAnimatedFeatures(mood: Mood, colorVar: string, state: MotionState) {
  const isSelected = state === "selected";
  const isHovered = state === "hovered";

  if (mood === "heavy") {
    return (
      <>
        <path
          d="M14.5 19.6 C16.3 18.2 18.2 17.8 19.8 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <path
          d="M32.5 19.6 C30.7 18.2 28.8 17.8 27.2 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
        <circle cx="17.8" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
        <circle cx="29.4" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
        <motion.path
          d="M16.2 26.8 C15.2 28.6 15.2 30.2 16.4 30.5 C17.6 30.8 18.1 29.2 17.3 27.2 Z"
          fill={colorVar}
          strokeWidth="1.3"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { y: [0, 2.2, 1.2], opacity: [0.65, 1, 0.95] }
              : isHovered
                ? { y: [0, 1.5, 0.7], opacity: [0.75, 1, 0.92] }
                : { y: 0, opacity: 0.9 }
          }
          transition={{ duration: state === "idle" ? 0.25 : 0.72, ease: "easeInOut" }}
        />
        <path
          d="M19.5 32.8 C21.8 29.6 25.8 29.6 28.2 32.6"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "sad") {
    return (
      <>
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { y: [0, -0.9, -0.4] }
              : isHovered
                ? { y: [0, -0.6, -0.2] }
                : { y: 0 }
          }
          transition={{ duration: state === "idle" ? 0.24 : 0.6, ease: "easeInOut" }}
        >
          <path
            d="M15.2 19 C16.9 18.2 18.4 17.8 19.6 17.7"
            strokeWidth="1.9"
            strokeLinecap="round"
            className={INK_STROKE_CLASS}
          />
          <path
            d="M31.8 19 C30.1 18.2 28.6 17.8 27.4 17.7"
            strokeWidth="1.9"
            strokeLinecap="round"
            className={INK_STROKE_CLASS}
          />
        </motion.g>
        <circle cx="18.1" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
        <circle cx="29.3" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
        <path
          d="M19.6 31.6 C22 29.4 25.6 29.4 28 31.4"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "okay") {
    return (
      <>
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scaleY: [1, 0.15, 1] }
              : isHovered
                ? { scaleY: [1, 0.2, 1] }
                : { scaleY: 1 }
          }
          transition={
            state === "idle"
              ? { duration: 0.2, ease: "easeOut" }
              : { duration: 0.35, delay: 0.1, ease: "easeInOut" }
          }
        >
          <circle cx="18.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
          <circle cx="29.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
        </motion.g>
        <path
          d="M18.6 30.2 C21.8 29.6 25.6 30.4 28.8 29.9"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
        />
      </>
    );
  }

  if (mood === "good") {
    return (
      <>
        <circle cx="18.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
        <circle cx="29.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
        <motion.path
          d="M18.2 28.4 C20.8 32.1 26.8 32.1 29.4 28.2"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scale: [1, 1.08, 1.02] }
              : isHovered
                ? { scale: [1, 1.05, 1.01] }
                : { scale: 1 }
          }
          transition={{ duration: state === "idle" ? 0.24 : 0.55, ease: "easeOut" }}
        />
      </>
    );
  }

  return (
    <>
      <path
        d="M14.8 22.8 C16.1 19.6 19.4 19.6 20.6 22.6"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
      <path
        d="M26.8 22.6 C28 19.6 31.3 19.6 32.6 22.8"
        strokeWidth="2.2"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
      <motion.g
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={
          isSelected
            ? { scale: [0.85, 1.25, 1], opacity: [0.75, 1, 0.95] }
            : isHovered
              ? { scale: [0.92, 1.18, 1], opacity: [0.85, 1, 0.92] }
              : { scale: 1, opacity: 0.9 }
        }
        transition={{ duration: state === "idle" ? 0.24 : 0.5, ease: "easeOut" }}
      >
        <path
          d="M13.2 26.6 L15.4 26.6"
          strokeWidth="1.8"
          strokeLinecap="round"
          stroke={colorVar}
        />
        <path
          d="M32 26.6 L34.2 26.6"
          strokeWidth="1.8"
          strokeLinecap="round"
          stroke={colorVar}
        />
      </motion.g>
      <path
        d="M17.8 28.4 C20.5 33 27 33 29.8 28.2"
        strokeWidth="2.3"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
      />
    </>
  );
}

/**
 * Hand-drawn editorial ink face illustration matching MindWeave's Open Doodles linework.
 * Pairs #2E3748 (light) / #E6E2D8 (dark) ink strokes with an offset mood-color wash.
 * Pass `animated` on interactive pickers to enable finite, emotion-tailored hover and selection motion.
 */
export function MoodIllustration({
  mood,
  size = "sm",
  selected = false,
  hovered = false,
  animated = false,
  className,
}: MoodIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const colorVar = MOOD_CONFIG[mood].cssVar;
  const shouldAnimate = animated && !prefersReducedMotion;

  if (!shouldAnimate) {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(MOOD_SIZES[size], "shrink-0", className)}
      >
        <circle
          cx="26"
          cy="26"
          r="15.5"
          fill={colorVar}
          fillOpacity={selected ? 0.55 : 0.34}
        />
        <path
          d="M23.5 7.2 C33 6.8 40.4 13.4 40.2 23.2 C40 33.2 33 39.8 23.4 39.6 C13.8 39.4 7.4 32.8 7.8 22.8 C8.2 13.4 14.2 7.6 23.5 7.2 Z"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={INK_STROKE_CLASS}
        />
        {renderStaticFeatures(mood, colorVar)}
      </svg>
    );
  }

  const state: MotionState = selected ? "selected" : hovered ? "hovered" : "idle";
  const headMotion = getHeadMotion(mood, state);

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(MOOD_SIZES[size], "shrink-0 overflow-visible", className)}
    >
      {/* Finite concentric confirmation ripple played once per selection */}
      {selected && (
        <motion.circle
          key="mood-selection-ripple"
          cx="24"
          cy="24"
          r="16"
          fill="none"
          stroke={colorVar}
          strokeWidth="1.6"
          style={TRANSFORM_CENTER_STYLE}
          initial={{ scale: 0.9, opacity: 0.55 }}
          animate={{ scale: 1.16, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      )}

      {/* Offset watercolor mood wash gliding smoothly under the ink head */}
      <motion.circle
        cx="26"
        cy="26"
        r="15.5"
        fill={colorVar}
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={{
          x: selected ? -2 : hovered ? -1.5 : 0,
          y: selected ? -2 : hovered ? -1.5 : 0,
          scale: selected ? 1.07 : hovered ? 1.05 : 1,
          fillOpacity: selected ? 0.62 : hovered ? 0.48 : 0.34,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
      />

      {/* Organic hand-drawn head and expressive features */}
      <motion.g
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={headMotion.animate}
        transition={headMotion.transition}
      >
        <path
          d="M23.5 7.2 C33 6.8 40.4 13.4 40.2 23.2 C40 33.2 33 39.8 23.4 39.6 C13.8 39.4 7.4 32.8 7.8 22.8 C8.2 13.4 14.2 7.6 23.5 7.2 Z"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={INK_STROKE_CLASS}
        />
        {renderAnimatedFeatures(mood, colorVar, state)}
      </motion.g>
    </svg>
  );
}
