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

const INK_STROKE_CLASS = "stroke-ink";
const INK_FILL_CLASS = "fill-ink";

type MotionState = "idle" | "hovered" | "selected";

function getHeadMotion(
  mood: Mood,
  state: MotionState
): { animate: TargetAndTransition; transition: Transition } {
  if (state === "idle") {
    return {
      animate: { x: 0, y: 0, rotate: 0, scaleX: 1, scaleY: 1 },
      transition: { duration: 0.28, ease: "easeOut" },
    };
  }

  const isSelected = state === "selected";

  switch (mood) {
    case "heavy":
      return {
        animate: isSelected
          ? { y: [0, 1.8, 0.7], rotate: [0, -2.2, -0.6], scaleX: 1, scaleY: 1 }
          : { y: [0, 1.3, 0.5], rotate: [0, -1.6, -0.4], scaleX: 1, scaleY: 1 },
        transition: { duration: isSelected ? 0.78 : 0.62, ease: "easeInOut" },
      };
    case "sad":
      return {
        animate: isSelected
          ? { rotate: [0, -4, -1.5], y: [0, 1.1, 0.3], scaleX: 1, scaleY: 1 }
          : { rotate: [0, -2.8, -0.8], y: [0, 0.7, 0.2], scaleX: 1, scaleY: 1 },
        transition: { duration: isSelected ? 0.72 : 0.58, ease: "easeInOut" },
      };
    case "okay":
      return {
        animate: isSelected
          ? { scaleX: [1, 1.03, 1], scaleY: [1, 1.03, 1], y: [0, -0.4, 0], rotate: 0 }
          : { scaleX: [1, 1.02, 1], scaleY: [1, 1.02, 1], y: 0, rotate: 0 },
        transition: { duration: isSelected ? 0.62 : 0.52, ease: "easeInOut" },
      };
    case "good":
      return {
        animate: isSelected
          ? { y: [0, -2.4, -0.6], rotate: [0, 2.8, 0], scaleX: 1, scaleY: 1 }
          : { y: [0, -1.8, -0.4], rotate: [0, 2, 0], scaleX: 1, scaleY: 1 },
        transition: { duration: isSelected ? 0.58 : 0.48, ease: "easeOut" },
      };
    case "great":
      return {
        animate: isSelected
          ? {
              scaleX: [1, 1.09, 0.94, 1.03, 1],
              scaleY: [1, 0.91, 1.08, 0.98, 1],
              y: [0, 1.0, -4.2, -0.6, 0],
              rotate: [0, -2, 2.5, 0],
            }
          : {
              scaleX: [1, 1.06, 0.96, 1.02, 1],
              scaleY: [1, 0.94, 1.05, 0.99, 1],
              y: [0, 0.7, -2.8, -0.4, 0],
              rotate: [0, -1.5, 1.8, 0],
            },
        transition: { duration: isSelected ? 0.72 : 0.58, ease: "easeOut" },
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

const SPARKLE_POSITIONS = [
  { x: 6.5, y: 10, scale: 0.95, delay: 0.05 },
  { x: 41.5, y: 9.5, scale: 1.05, delay: 0.14 },
  { x: 42, y: 34, scale: 0.85, delay: 0.22 },
  { x: 6, y: 33, scale: 0.8, delay: 0.3 },
];

const SUN_TICKS = [
  { d: "M14 6.2 L12.5 3.6", delay: 0.04 },
  { d: "M24 3.8 L24 0.8", delay: 0.12 },
  { d: "M34 6.2 L35.5 3.6", delay: 0.2 },
];

function renderAnimatedFeatures(mood: Mood, colorVar: string, state: MotionState) {
  const isSelected = state === "selected";
  const isHovered = state === "hovered";

  if (mood === "heavy") {
    return (
      <>
        {/* Furrowed brows pressing gently inward and down */}
        <motion.path
          d="M14.5 19.6 C16.3 18.2 18.2 17.8 19.8 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { rotate: 6, y: 0.9 }
              : isHovered
                ? { rotate: 4, y: 0.6 }
                : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.4, ease: "easeInOut" }}
        />
        <motion.path
          d="M32.5 19.6 C30.7 18.2 28.8 17.8 27.2 17.8"
          strokeWidth="2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { rotate: -6, y: 0.9 }
              : isHovered
                ? { rotate: -4, y: 0.6 }
                : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.4, ease: "easeInOut" }}
        />

        {/* Weary eyelid droop and slow periodic blink */}
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scaleY: [1, 0.18, 0.68, 1] }
              : isHovered
                ? { scaleY: [1, 0.28, 0.78, 1] }
                : { scaleY: 1 }
          }
          transition={
            isSelected
              ? { duration: 1.1, repeat: Infinity, repeatDelay: 2.7, ease: "easeInOut" }
              : { duration: 0.55, ease: "easeInOut" }
          }
        >
          <circle cx="17.8" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
          <circle cx="29.4" cy="23.2" r="1.7" className={INK_FILL_CLASS} />
        </motion.g>

        {/* Teardrop forming, sliding down the cheek, dropping off, and fading */}
        <motion.path
          d="M16.2 25.4 C15.2 27.2 15.2 28.8 16.4 29.1 C17.6 29.4 18.1 27.8 17.3 25.8 Z"
          fill={colorVar}
          strokeWidth="1.25"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? {
                  y: [0, 1.5, 6.2, 8.8],
                  scale: [0.38, 1, 1, 0.6],
                  opacity: [0, 0.95, 0.9, 0],
                }
              : isHovered
                ? {
                    y: [0, 1.4, 5.2],
                    scale: [0.55, 1, 0.85],
                    opacity: [0, 0.95, 0],
                  }
                : { y: 1.4, scale: 1, opacity: 0.88 }
          }
          transition={
            isSelected
              ? { duration: 2.1, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }
              : isHovered
                ? { duration: 1.25, ease: "easeInOut" }
                : { duration: 0.25 }
          }
        />

        {/* Weighted mouth curve */}
        <motion.path
          d="M19.5 32.8 C21.8 29.6 25.8 29.6 28.2 32.6"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { y: [0, 0.6, 0.3], scaleX: [1, 0.95, 0.98] }
              : isHovered
                ? { y: 0.4, scaleX: 0.97 }
                : { y: 0, scaleX: 1 }
          }
          transition={{ duration: 0.55, ease: "easeInOut" }}
        />

        {/* Soft exhale sigh puff drifting beside cheek/mouth */}
        {(isSelected || isHovered) && (
          <motion.path
            d="M36.8 31.2 C38.8 30.2 39.6 32.4 41.6 31.4"
            stroke={colorVar}
            strokeWidth="1.7"
            strokeLinecap="round"
            style={TRANSFORM_CENTER_STYLE}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.7 }}
            animate={{
              x: [0, 3.8],
              y: [0, 1.2],
              scale: [0.7, 1.15],
              opacity: [0, 0.72, 0],
            }}
            transition={
              isSelected
                ? {
                    duration: 1.8,
                    delay: 0.35,
                    repeat: Infinity,
                    repeatDelay: 1.7,
                    ease: "easeOut",
                  }
                : { duration: 1.1, delay: 0.1, ease: "easeOut" }
            }
          />
        )}
      </>
    );
  }

  if (mood === "sad") {
    return (
      <>
        {/* Tender upturned inner brows */}
        <motion.path
          d="M15.2 19 C16.9 18.2 18.4 17.8 19.6 17.7"
          strokeWidth="1.9"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { rotate: -5.5, y: -0.5 }
              : isHovered
                ? { rotate: -4, y: -0.35 }
                : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.45, ease: "easeInOut" }}
        />
        <motion.path
          d="M31.8 19 C30.1 18.2 28.6 17.8 27.4 17.7"
          strokeWidth="1.9"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { rotate: 5.5, y: -0.5 }
              : isHovered
                ? { rotate: 4, y: -0.35 }
                : { rotate: 0, y: 0 }
          }
          transition={{ duration: 0.45, ease: "easeInOut" }}
        />

        {/* Downcast eye gaze with soft blink */}
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? {
                  x: [0, -1.7, -1.1, 0],
                  y: [0, 1.3, 0.9, 0],
                  scaleY: [1, 1, 0.16, 1],
                }
              : isHovered
                ? { x: [0, -1.4, -0.8], y: [0, 1.1, 0.7], scaleY: 1 }
                : { x: 0, y: 0, scaleY: 1 }
          }
          transition={
            isSelected
              ? { duration: 2.6, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }
              : { duration: 0.7, ease: "easeInOut" }
          }
        >
          <circle cx="18.1" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
          <circle cx="29.3" cy="23.1" r="1.7" className={INK_FILL_CLASS} />
        </motion.g>

        {/* Mouth softening slightly deeper */}
        <motion.path
          d="M19.6 31.6 C22 29.4 25.6 29.4 28 31.4"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { y: 0.65, scaleX: 0.94 }
              : isHovered
                ? { y: 0.45, scaleX: 0.96 }
                : { y: 0, scaleX: 1 }
          }
          transition={{ duration: 0.45, ease: "easeInOut" }}
        />

        {/* Misty raindrop drifting gently along the outer right edge */}
        {(isSelected || isHovered) && (
          <motion.path
            d="M40.5 13 C39.6 14.7 39.6 16.1 40.5 16.4 C41.4 16.1 41.4 14.7 40.5 13 Z"
            fill={colorVar}
            stroke={colorVar}
            strokeWidth="0.6"
            style={TRANSFORM_CENTER_STYLE}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: [0, 11], opacity: [0, 0.78, 0] }}
            transition={
              isSelected
                ? { duration: 2.2, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" }
                : { duration: 1.25, ease: "easeInOut" }
            }
          />
        )}
      </>
    );
  }

  if (mood === "okay") {
    return (
      <>
        {/* Natural double-blink and subtle side-to-side glance */}
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? {
                  x: [0, 1.5, -1.2, 0, 0, 0],
                  scaleY: [1, 1, 1, 1, 0.12, 1],
                }
              : isHovered
                ? {
                    x: [0, 1.1, -0.8, 0],
                    scaleY: [1, 0.12, 1, 1],
                  }
                : { x: 0, scaleY: 1 }
          }
          transition={
            isSelected
              ? { duration: 3.1, repeat: Infinity, repeatDelay: 1.1, ease: "easeInOut" }
              : { duration: 0.72, ease: "easeInOut" }
          }
        >
          <circle cx="18.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
          <circle cx="29.2" cy="22.4" r="1.8" className={INK_FILL_CLASS} />
        </motion.g>

        {/* Calm breathing mouth wave */}
        <motion.path
          d="M18.6 30.2 C21.8 29.6 25.6 30.4 28.8 29.9"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scaleX: [1, 1.08, 0.96, 1], y: [0, -0.45, 0.35, 0] }
              : isHovered
                ? { scaleX: [1, 1.05, 1], y: [0, -0.25, 0] }
                : { scaleX: 1, y: 0 }
          }
          transition={
            isSelected
              ? { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.6, ease: "easeInOut" }
          }
        />
      </>
    );
  }

  if (mood === "good") {
    return (
      <>
        {/* Warm eye crinkle-blink */}
        <motion.g
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scaleY: [1, 0.2, 1], y: [0, -0.5, 0] }
              : isHovered
                ? { scaleY: [1, 0.25, 1], y: [0, -0.35, 0] }
                : { scaleY: 1, y: 0 }
          }
          transition={
            isSelected
              ? { duration: 0.52, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }
              : { duration: 0.42, ease: "easeInOut" }
          }
        >
          <circle cx="18.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
          <circle cx="29.2" cy="22" r="1.8" className={INK_FILL_CLASS} />
        </motion.g>

        {/* Soft warm cheek tints */}
        <motion.g
          initial={false}
          animate={{ opacity: isSelected ? 0.55 : isHovered ? 0.38 : 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <circle cx="14.1" cy="26.3" r="2.1" fill={colorVar} />
          <circle cx="33.4" cy="26.3" r="2.1" fill={colorVar} />
        </motion.g>

        {/* Widening warm smile */}
        <motion.path
          d="M18.2 28.4 C20.8 32.1 26.8 32.1 29.4 28.2"
          strokeWidth="2.2"
          strokeLinecap="round"
          className={INK_STROKE_CLASS}
          style={TRANSFORM_CENTER_STYLE}
          initial={false}
          animate={
            isSelected
              ? { scaleX: [0.94, 1.14, 1.06], y: [0.5, -0.9, -0.4] }
              : isHovered
                ? { scaleX: [0.96, 1.1, 1.04], y: [0.3, -0.6, -0.25] }
                : { scaleX: 1, y: 0 }
          }
          transition={{ duration: 0.52, ease: "easeOut" }}
        />

        {/* Three warm sun-ray ticks blossoming above the face */}
        {(isSelected || isHovered) &&
          SUN_TICKS.map((tick, idx) => (
            <motion.path
              key={idx}
              d={tick.d}
              stroke={colorVar}
              strokeWidth="1.9"
              strokeLinecap="round"
              style={TRANSFORM_CENTER_STYLE}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={
                isSelected
                  ? { scale: [0.4, 1.14, 0.95], opacity: [0, 0.88, 0.65] }
                  : { scale: [0.4, 1.05, 0.85], opacity: [0, 0.72, 0.5] }
              }
              transition={
                isSelected
                  ? {
                      duration: 1.4,
                      delay: tick.delay,
                      repeat: Infinity,
                      repeatDelay: 2.1,
                      ease: "easeOut",
                    }
                  : { duration: 0.5, delay: tick.delay, ease: "easeOut" }
              }
            />
          ))}
      </>
    );
  }

  return (
    <>
      {/* Happy arched eyes lifting joyfully */}
      <motion.g
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={
          isSelected
            ? { y: [0, -1.7, -0.7], scaleY: [1, 1.18, 1.05] }
            : isHovered
              ? { y: [0, -1.2, -0.5], scaleY: [1, 1.12, 1.03] }
              : { y: 0, scaleY: 1 }
        }
        transition={{ duration: 0.48, ease: "easeOut" }}
      >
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
      </motion.g>

      {/* Blooming rosy cheek marks */}
      <motion.g
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={
          isSelected
            ? { scaleX: [0.75, 1.35, 1.15], opacity: [0.55, 1, 0.92] }
            : isHovered
              ? { scaleX: [0.85, 1.2, 1.08], opacity: [0.65, 1, 0.9] }
              : { scaleX: 1, opacity: 0.85 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <path
          d="M13.2 26.6 L15.4 26.6"
          strokeWidth="1.9"
          strokeLinecap="round"
          stroke={colorVar}
        />
        <path
          d="M32 26.6 L34.2 26.6"
          strokeWidth="1.9"
          strokeLinecap="round"
          stroke={colorVar}
        />
      </motion.g>

      {/* Bright lifted grin */}
      <motion.path
        d="M17.8 28.4 C20.5 33 27 33 29.8 28.2"
        strokeWidth="2.3"
        strokeLinecap="round"
        className={INK_STROKE_CLASS}
        style={TRANSFORM_CENTER_STYLE}
        initial={false}
        animate={
          isSelected
            ? { scaleX: [0.96, 1.14, 1.06], scaleY: [0.96, 1.22, 1.08], y: [0, -1, -0.4] }
            : isHovered
              ? { scaleX: [0.98, 1.1, 1.04], scaleY: [0.98, 1.14, 1.05], y: [0, -0.7, -0.2] }
              : { scaleX: 1, scaleY: 1, y: 0 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
      />

      {/* Four hand-drawn ink sparkles radiating outward */}
      {(isSelected || isHovered) &&
        SPARKLE_POSITIONS.map((spark, idx) => (
          <g key={idx} transform={`translate(${spark.x}, ${spark.y})`}>
            <motion.g
              style={TRANSFORM_CENTER_STYLE}
              initial={{ scale: 0, opacity: 0, rotate: -20 }}
              animate={
                isSelected
                  ? {
                      scale: [0, spark.scale * 1.15, spark.scale * 0.78, spark.scale],
                      opacity: [0, 0.95, 0.55, 0.85],
                      rotate: [-20, 12, 0],
                    }
                  : {
                      scale: [0, spark.scale, 0.85],
                      opacity: [0, 0.85, 0.6],
                      rotate: [-15, 8],
                    }
              }
              transition={
                isSelected
                  ? {
                      duration: 1.5,
                      delay: spark.delay,
                      repeat: Infinity,
                      repeatDelay: 1.8,
                      ease: "easeOut",
                    }
                  : { duration: 0.45, delay: spark.delay, ease: "easeOut" }
              }
            >
              <path
                d="M0 -2.6 L0 2.6 M-2.6 0 L2.6 0"
                stroke={idx % 2 === 0 ? colorVar : "var(--ink)"}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </motion.g>
          </g>
        ))}
    </>
  );
}

/**
 * Hand-drawn editorial ink face illustration matching MindWeave's Open Doodles linework.
 * Pairs theme ink strokes (--ink) with an offset mood-color wash.
 * Pass `animated` on interactive pickers to enable expressive, emotion-tailored facial motion.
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
          animate={{ scale: 1.18, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      )}

      {/* Calm balanced breath ring for selected "okay" mood */}
      {mood === "okay" && selected && (
        <motion.circle
          cx="24"
          cy="24"
          r="17.5"
          fill="none"
          stroke={colorVar}
          strokeWidth="1.3"
          style={TRANSFORM_CENTER_STYLE}
          initial={{ scale: 0.94, opacity: 0.18 }}
          animate={{ scale: [0.94, 1.09, 0.94], opacity: [0.18, 0.44, 0.18] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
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
