"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Loader2,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/hooks/use-preferences";
import { useOptionalPrivacyLock } from "@/components/layout/privacy-lock-provider";
import { triggerHaptic } from "@/lib/haptics";
import {
  MAX_REFLECTION_FOLLOW_UP_TURNS,
  type AiReflection,
  type ReflectionFollowUpTurn,
} from "@/types";
import { cn } from "@/lib/utils";

interface AiReflectionCardProps {
  reflection: AiReflection;
  onDismiss?: () => void;
  onTurnsUpdated?: (turns: ReflectionFollowUpTurn[]) => void;
}

const STARTER_CHIPS: Record<"en" | "id", string[]> = {
  en: [
    "I think what lingered most is...",
    "What I actually needed in that moment was...",
  ],
  id: [
    "Yang paling masih terngiang sebenarnya...",
    "Yang sebenarnya kubutuhkan saat itu adalah...",
  ],
};

function getInitialTurns(raw: unknown): ReflectionFollowUpTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is ReflectionFollowUpTurn => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Record<string, unknown>;
    return (
      (candidate.role === "user" || candidate.role === "assistant") &&
      typeof candidate.text === "string" &&
      typeof candidate.createdAt === "string"
    );
  });
}

export function AiReflectionCard({
  reflection,
  onDismiss,
  onTurnsUpdated,
}: AiReflectionCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const { data: preferences } = usePreferences();
  const privacyLock = useOptionalPrivacyLock();
  const uiLang: "en" | "id" = preferences?.preferredLanguage === "id" ? "id" : "en";

  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const [turns, setTurns] = useState<ReflectionFollowUpTurn[]>(() =>
    getInitialTurns(reflection.followUpTurns)
  );
  const [expanded, setExpanded] = useState(
    () => getInitialTurns(reflection.followUpTurns).length > 0
  );
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reflection.isRead) {
      fetch(`/api/ai/reflections/${reflection.id}/read`, { method: "POST" }).catch(
        () => {}
      );
    }
  }, [reflection.id, reflection.isRead]);

  if (dismissed) return null;

  const turnsUsed = turns.filter((t) => t.role === "user").length;
  const maxTurns = MAX_REFLECTION_FOLLOW_UP_TURNS;
  const isComplete = turnsUsed >= maxTurns;
  const hasSupportFlag = turns.some(
    (t) => t.role === "assistant" && t.suggestSupport
  );

  const handleSend = async (textToSend?: string) => {
    const message = (textToSend ?? draft).trim();
    if (message.length < 2 || sending || isComplete) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/ai/reflections/${reflection.id}/follow-up`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(
          json.message ||
            (uiLang === "id"
              ? "Gagal melanjutkan refleksi. Coba lagi."
              : "Could not continue this reflection right now.")
        );
        return;
      }

      const nextTurns: ReflectionFollowUpTurn[] = json.data?.turns ?? [];
      setTurns(nextTurns);
      setDraft("");
      triggerHaptic("success");
      onTurnsUpdated?.(nextTurns);
    } catch {
      const msg =
        uiLang === "id"
          ? "Gagal terhubung. Periksa koneksimu dan coba lagi."
          : "Could not connect. Check your connection and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-gradient-to-br from-brand-soft/60 to-warm-soft/60 border border-warm/30 p-5 rounded-2xl flex flex-col gap-3 relative"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-brand">
          <Sparkles aria-hidden="true" className="w-4 h-4" />
          <span className="text-[11px] font-semibold uppercase tracking-wider">
            {uiLang === "id" ? "Refleksi MindWeave" : "MindWeave Reflection"}
          </span>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              onDismiss();
            }}
            className="min-h-9 min-w-9 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors"
            aria-label={uiLang === "id" ? "Tutup refleksi" : "Dismiss reflection"}
          >
            <X aria-hidden="true" className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-sm font-serif italic leading-relaxed text-foreground/90">
        {reflection.reflectionText}
      </p>

      {/* Expandable Go Deeper Thread */}
      <div className="pt-2 border-t border-border/40 flex flex-col gap-3">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => {
            triggerHaptic("light");
            setExpanded((prev) => !prev);
          }}
          className="w-full flex items-center justify-between gap-2 min-h-9 px-2 -mx-2 rounded-xl text-left text-xs font-medium text-brand hover:bg-brand-soft/50 transition-colors"
        >
          <span>
            {uiLang === "id"
              ? "Renungkan lebih dalam"
              : "Explore this a little further"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="tabular-nums">
              {turnsUsed} / {maxTurns}
            </span>
            {expanded ? (
              <ChevronUp aria-hidden="true" className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown aria-hidden="true" className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="flex flex-col gap-3 overflow-hidden"
            >
              {/* Starter chips when no turns yet */}
              {turns.length === 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_CHIPS[uiLang].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        triggerHaptic("selection");
                        setDraft(chip);
                      }}
                      className="min-h-8 px-3 rounded-full bg-card/85 border border-border/80 text-[11px] text-muted-foreground hover:text-brand hover:border-brand/40 transition-colors text-left"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {/* Conversation turns */}
              {turns.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  {turns.map((turn, idx) => (
                    <div
                      key={`${turn.role}-${idx}-${turn.createdAt}`}
                      className={cn(
                        "rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border",
                        turn.role === "user"
                          ? "bg-card/90 border-border text-foreground ml-4 font-sans"
                          : "bg-brand-soft/45 border-brand/20 text-foreground/90 mr-4 font-serif italic text-[13px]"
                      )}
                    >
                      {turn.text}
                    </div>
                  ))}
                </div>
              )}

              {/* Gentle human support prompt if crisis cue appeared */}
              {hasSupportFlag && privacyLock && (
                <div className="rounded-xl p-3 bg-card/95 border border-warm/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-[11px] text-foreground leading-relaxed">
                    {uiLang === "id"
                      ? "Jika semuanya terasa sangat berat sekarang, kamu bisa membuka latihan napas atau menghubungi bantuan manusia kapan saja."
                      : "If things feel heavy right now, you can open calming tools or reach a real person who is ready to listen."}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => privacyLock.openCalmReset("help")}
                    className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-full h-9 px-3.5 text-[11px] gap-1.5 shrink-0"
                  >
                    <HeartHandshake aria-hidden="true" className="w-3.5 h-3.5" />
                    {uiLang === "id"
                      ? "Buka Ruang Tenang & Bantuan"
                      : "Open Calm Reset & Helplines"}
                  </Button>
                </div>
              )}

              {/* Composer or closing note */}
              {isComplete ? (
                <p className="text-[11px] text-muted-foreground text-center py-1 italic">
                  {uiLang === "id"
                    ? "Tiga jeda refleksi untuk catatan ini telah selesai. Beri dirimu waktu untuk beristirahat."
                    : "You completed three quiet moments of reflection here. Give yourself space to let it settle."}
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSend();
                  }}
                  className="flex flex-col gap-2"
                >
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    maxLength={1200}
                    rows={2}
                    disabled={sending}
                    placeholder={
                      uiLang === "id"
                        ? "Tulis satu pikiran singkat untuk melanjutkan..."
                        : "Share a brief thought to sit with this further..."
                    }
                    className="w-full rounded-xl bg-card/90 border border-border px-3 py-2 text-[16px] sm:text-xs font-sans text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 resize-none"
                  />
                  {error && (
                    <p role="alert" className="text-[11px] text-destructive font-medium">
                      {error}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      {draft.length} / 1200
                    </span>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={sending || draft.trim().length < 2}
                      className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-full h-9 px-4 text-xs gap-1.5"
                    >
                      {sending ? (
                        <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send aria-hidden="true" className="w-3.5 h-3.5" />
                      )}
                      {uiLang === "id" ? "Kirim" : "Share"}
                    </Button>
                  </div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Helpful feedback footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] text-muted-foreground">
        <span>
          {uiLang === "id"
            ? "Apakah refleksi ini terasa lembut dan membantu?"
            : "Was this reflection gentle and helpful?"}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFeedback("up")}
            className={cn(
              "p-1.5 rounded-full transition-colors",
              feedback === "up"
                ? "bg-success/15 text-success"
                : "hover:bg-muted text-muted-foreground"
            )}
            aria-label={uiLang === "id" ? "Membantu" : "Helpful"}
          >
            <ThumbsUp aria-hidden="true" className="w-3.5 h-3.5" />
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
            aria-label={uiLang === "id" ? "Kurang membantu" : "Not helpful"}
          >
            <ThumbsDown aria-hidden="true" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
