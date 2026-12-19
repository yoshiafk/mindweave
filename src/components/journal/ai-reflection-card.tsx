"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ThumbsDown, ThumbsUp, X } from "lucide-react";
import type { AiReflection } from "@/types";
import { cn } from "@/lib/utils";

interface AiReflectionCardProps {
  reflection: AiReflection;
  onDismiss?: () => void;
}

export function AiReflectionCard({ reflection, onDismiss }: AiReflectionCardProps) {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!reflection.isRead) {
      fetch(`/api/ai/reflections/${reflection.id}/read`, { method: "POST" }).catch(() => {});
    }
  }, [reflection.id, reflection.isRead]);

  if (dismissed) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-gradient-to-br from-[#4A5B7C]/[0.05] to-[#B8A9C9]/[0.12] border border-[#B8A9C9]/40 p-5 rounded-2xl flex flex-col gap-3 relative"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[#4A5B7C] dark:text-[#8FA1C4]">
          <Sparkles className="w-4 h-4" />
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            MindWeave Reflection
          </span>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              onDismiss();
            }}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss reflection"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-sm font-serif italic leading-relaxed text-foreground/90">
        {reflection.reflectionText}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
        <span>Was this reflection gentle and helpful?</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFeedback("up")}
            className={cn(
              "p-1.5 rounded-full transition-colors",
              feedback === "up"
                ? "bg-[#436654]/15 text-[#436654] dark:bg-[#A3C2B1]/20 dark:text-[#A3C2B1]"
                : "hover:bg-muted text-muted-foreground"
            )}
            aria-label="Helpful"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setFeedback("down")}
            className={cn(
              "p-1.5 rounded-full transition-colors",
              feedback === "down"
                ? "bg-destructive/20 text-destructive"
                : "hover:bg-muted text-muted-foreground"
            )}
            aria-label="Not helpful"
          >
            <ThumbsDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
