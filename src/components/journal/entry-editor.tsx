"use client";

import React, { useState, useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useCreateEntry, useUpdateEntry } from "@/hooks/use-entries";
import { WritingPrompt } from "./writing-prompt";
import { MoodSelector } from "./mood-selector";
import { VoiceRecorderButton } from "./voice-recorder-button";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowLeft, Maximize2, Minimize2, Loader2, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { type Mood, type JournalEntry } from "@/types";
import { JOURNAL_TEMPLATES } from "@/lib/journal-templates";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

function escapePlainText(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface EntryEditorProps {
  entryDate: string; // YYYY-MM-DD
  moodBefore: Mood | null;
  selectedTags: string[];
  emotionNuances?: string[];
  contextFactors?: string[];
  templateUsed?: string | null;
  initialIsVoiceTranscription?: boolean;
  onSuccess: (entry: JournalEntry) => void;
  onBack: () => void;
  initialEntryId?: number | null;
  initialContent?: string;
  language?: "en" | "id";
}

export function EntryEditor({
  entryDate,
  moodBefore,
  selectedTags,
  emotionNuances = [],
  contextFactors = [],
  templateUsed = null,
  initialIsVoiceTranscription = false,
  onSuccess,
  onBack,
  initialEntryId = null,
  initialContent = "",
  language = "en",
}: EntryEditorProps) {
  const [mounted, setMounted] = useState(false);
  const [entryId, setEntryId] = useState<number | null>(initialEntryId);
  const [isVoiceTranscription, setIsVoiceTranscription] = useState(
    initialIsVoiceTranscription
  );
  const [activeTemplate, setActiveTemplate] = useState<string | null>(templateUsed);
  
  // Auto-save States
  const [lastSavedContent, setLastSavedContent] = useState(initialContent);
  const [saveStatus, setSaveStatus] = useState<"draft" | "saving" | "saved" | "error">("draft");
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);

  // Focus Mode
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Idle Prompt State
  const [showPrompt, setShowPrompt] = useState(false);
  const idleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Post-Writing Mood Check-in Modal
  const [showMoodCheckIn, setShowMoodCheckIn] = useState(false);
  const [moodAfter, setMoodAfter] = useState<Mood | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createMutation = useCreateEntry();
  const updateMutation = useUpdateEntry();

  // Stable refs for autosave interval so typing does not reset the timer loop
  const entryIdRef = useRef<number | null>(initialEntryId);
  const lastSavedContentRef = useRef<string>(initialContent);
  const saveStatusRef = useRef<"draft" | "saving" | "saved" | "error">("draft");
  const selectedTagsRef = useRef<string[]>(selectedTags);
  const emotionNuancesRef = useRef<string[]>(emotionNuances);
  const contextFactorsRef = useRef<string[]>(contextFactors);
  const templateUsedRef = useRef<string | null>(templateUsed);
  const isVoiceRef = useRef<boolean>(initialIsVoiceTranscription);
  const moodBeforeRef = useRef<Mood | null>(moodBefore);
  const createMutateRef = useRef(createMutation.mutateAsync);
  const updateMutateRef = useRef(updateMutation.mutateAsync);

  useEffect(() => {
    entryIdRef.current = entryId;
    lastSavedContentRef.current = lastSavedContent;
    saveStatusRef.current = saveStatus;
    selectedTagsRef.current = selectedTags;
    emotionNuancesRef.current = emotionNuances;
    contextFactorsRef.current = contextFactors;
    templateUsedRef.current = activeTemplate;
    isVoiceRef.current = isVoiceTranscription;
    moodBeforeRef.current = moodBefore;
    createMutateRef.current = createMutation.mutateAsync;
    updateMutateRef.current = updateMutation.mutateAsync;
  });

  // Prevent Tiptap Hydration mismatch
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder:
          language === "id"
            ? "Apa yang sedang kamu rasakan? Tuliskan isi hatimu pelan-pelan..."
            : "How are you feeling? Type your heart out...",
        emptyEditorClass: "is-editor-empty before:content-[attr(data-placeholder)] before:text-neutral-400 dark:before:text-neutral-600 before:absolute before:left-0 before:pointer-events-none font-serif italic text-[16px] sm:text-[17px] leading-[1.75]",
      }),
    ],
    content: initialContent || "",
    editorProps: {
      attributes: {
        class: "focus:outline-none min-h-[260px] flex-1 overflow-y-auto scroll-pb-24 font-serif text-[16px] sm:text-[17px] leading-[1.75] text-neutral-800 dark:text-neutral-200 relative",
      },
    },
  });

  // Track user typing to reset 30s idle prompt timer
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      const currentContent = editor.getHTML();
      if (currentContent !== lastSavedContent) {
        setSaveStatus("draft");
      }

      // Reset idle timer
      if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
      setShowPrompt(false);

      idleTimeoutRef.current = setTimeout(() => {
        const text = editor.getText().trim();
        // Show prompt if user is focused and has typed some characters but then paused
        if (text.length > 0 && editor.isFocused) {
          setShowPrompt(true);
        }
      }, 30000); // 30 seconds
    };

    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
      if (idleTimeoutRef.current) clearTimeout(idleTimeoutRef.current);
    };
  }, [editor, lastSavedContent]);

  // 10-second Autosave Loop (stable interval via refs)
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!editor) return;
      const currentContent = editor.getHTML();
      const plainText = editor.getText().trim();

      if (!plainText || currentContent === lastSavedContentRef.current || saveStatusRef.current === "saving") {
        return;
      }

      saveStatusRef.current = "saving";
      setSaveStatus("saving");
      try {
        if (entryIdRef.current) {
          await updateMutateRef.current({
            id: entryIdRef.current,
            input: {
              entryText: currentContent,
              tags: selectedTagsRef.current,
              emotionNuances: emotionNuancesRef.current,
              contextFactors: contextFactorsRef.current,
              templateUsed: templateUsedRef.current,
              isVoiceTranscription: isVoiceRef.current,
              moodBefore: moodBeforeRef.current || undefined,
              finalize: false,
            },
          });
          setSaveStatus("saved");
          setLastSavedContent(currentContent);
          setLastSavedTime(new Date());
        } else {
          const res = await createMutateRef.current({
            entryDate,
            entryText: currentContent,
            moodBefore: moodBeforeRef.current || undefined,
            tags: selectedTagsRef.current,
            emotionNuances: emotionNuancesRef.current,
            contextFactors: contextFactorsRef.current,
            templateUsed: templateUsedRef.current,
            isVoiceTranscription: isVoiceRef.current,
            finalize: false,
          });
          entryIdRef.current = res.data.id;
          setEntryId(res.data.id);
          setSaveStatus("saved");
          setLastSavedContent(currentContent);
          setLastSavedTime(new Date());
        }
      } catch (err) {
        console.error("Autosave failed:", err);
        setSaveStatus("error");
      }
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [editor, entryDate]);

  const handleSelectPrompt = (prompt: string) => {
    if (!editor) return;
    editor.commands.insertContent(`<p class="italic text-neutral-500 dark:text-neutral-400">Prompt: ${prompt}</p><p></p>`);
    editor.commands.focus();
    setShowPrompt(false);
  };

  const handleVoiceTranscribed = (text: string) => {
    if (!editor) return;
    const paragraphs = text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${escapePlainText(p).replace(/\n/g, "<br />")}</p>`)
      .join("");
    if (!paragraphs) return;
    editor.chain().focus().insertContent(paragraphs).run();
    isVoiceRef.current = true;
    setIsVoiceTranscription(true);
    setSaveStatus("draft");
  };

  const handleInsertQuickTemplate = (id: string) => {
    if (!editor) return;
    const tpl = JOURNAL_TEMPLATES.find((t) => t.id === id);
    if (!tpl || !tpl.html[language]) return;
    triggerHaptic("selection");
    editor.commands.setContent(tpl.html[language]);
    editor.commands.focus();
    templateUsedRef.current = id;
    setActiveTemplate(id);
    setSaveStatus("draft");
  };

  const handleDoneClick = () => {
    if (!editor || editor.getText().trim().length === 0) return;
    triggerHaptic("light");
    // Open post-writing emotional check-in
    setShowMoodCheckIn(true);
  };

  const handleFinalSubmit = async () => {
    if (!editor || isSubmitting) return;
    setIsSubmitting(true);

    const currentContent = editor.getHTML();

    try {
      let finalEntry;
      if (entryId) {
        finalEntry = await updateMutation.mutateAsync({
          id: entryId,
          input: {
            entryText: currentContent,
            moodAfter: moodAfter || undefined,
            moodBefore: moodBefore || undefined,
            tags: selectedTags,
            emotionNuances,
            contextFactors,
            templateUsed: activeTemplate,
            isVoiceTranscription,
            finalize: true,
          },
        });
      } else {
        const res = await createMutation.mutateAsync({
          entryDate,
          entryText: currentContent,
          moodBefore: moodBefore || undefined,
          moodAfter: moodAfter || undefined,
          tags: selectedTags,
          emotionNuances,
          contextFactors,
          templateUsed: activeTemplate,
          isVoiceTranscription,
          finalize: true,
        });
        finalEntry = res.data;
      }
      triggerHaptic("success");
      onSuccess(finalEntry);
    } catch (err) {
      console.error("Final save failed:", err);
    } finally {
      setIsSubmitting(false);
      setShowMoodCheckIn(false);
    }
  };

  const getStatusText = () => {
    if (saveStatus === "saving") return language === "id" ? "Menyimpan..." : "Saving...";
    if (saveStatus === "saved") {
      if (!lastSavedTime) return language === "id" ? "Baru tersimpan" : "Saved just now";
      return language === "id"
        ? `Tersimpan pukul ${format(lastSavedTime, "HH:mm")}`
        : `Saved at ${format(lastSavedTime, "HH:mm")}`;
    }
    if (saveStatus === "error") return language === "id" ? "Gagal menyimpan" : "Couldn't save";
    return language === "id" ? "Draf" : "Draft";
  };

  if (!mounted) {
    return (
      <div className="h-64 bg-white/40 dark:bg-neutral-800/40 border border-border/40 dark:border-neutral-700/20 rounded-2xl animate-pulse flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-neutral-300 animate-spin" />
      </div>
    );
  }

  const isTextEmpty = !editor || editor.getText().trim().length === 0;

  return (
    <div
      className={cn(
        "flex flex-col flex-1 transition-all duration-500 relative",
        isFullScreen
          ? "fixed inset-0 z-50 bg-background p-6 flex flex-col md:p-8"
          : "w-full"
      )}
    >
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/60 dark:border-neutral-800/60 z-10">
        <div className="flex items-center gap-2">
          {!isFullScreen && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to journal"
              className="min-h-11 min-w-11 flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-muted-foreground hover:text-foreground -ml-2"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            </button>
          )}
          <span className="text-[11px] font-sans font-medium text-muted-foreground bg-surface-sunken px-2.5 py-0.5 rounded-md">
            {getStatusText()}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <VoiceRecorderButton
            language={language}
            disabled={isSubmitting}
            onTranscribed={handleVoiceTranscribed}
          />
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setIsFullScreen(!isFullScreen);
            }}
            className="min-h-11 min-w-11 flex items-center justify-center hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-muted-foreground hover:text-foreground"
            aria-label={
              isFullScreen
                ? language === "id"
                  ? "Keluar dari mode fokus"
                  : "Exit focus mode"
                : language === "id"
                  ? "Masuk ke mode fokus"
                  : "Enter focus mode"
            }
          >
            {isFullScreen ? <Minimize2 aria-hidden="true" className="w-4 h-4" /> : <Maximize2 aria-hidden="true" className="w-4 h-4" />}
          </button>

          <Button
            onClick={handleDoneClick}
            disabled={isTextEmpty}
            className="bg-primary hover:bg-brand-hover dark:bg-brand dark:hover:bg-brand-hover text-primary-foreground rounded-full font-sans text-xs px-4 h-8 gap-1 shadow-sm transition-all duration-300"
          >
            <Check className="w-3.5 h-3.5" />
            {language === "id" ? "Selesai" : "Done"}
          </Button>
        </div>
      </div>

      {isTextEmpty && !activeTemplate && (
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground mr-1">
            <Sparkles aria-hidden="true" className="w-3 h-3 text-brand" />
            {language === "id" ? "Panduan:" : "Guide:"}
          </span>
          {JOURNAL_TEMPLATES.filter((t) => t.id !== "freeform").map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleInsertQuickTemplate(tpl.id)}
              className="min-h-7 px-2.5 rounded-full border border-border bg-card text-[10px] font-medium text-muted-foreground hover:text-brand hover:border-brand/40 transition-colors"
            >
              {tpl.name[language]}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 flex flex-col relative py-2 rounded-xl focus-within:ring-2 focus-within:ring-ring/50 px-1">
        <EditorContent editor={editor} className="flex-1" />

        {/* 30s Idle Writing Prompt drawer */}
        <WritingPrompt
          isVisible={showPrompt}
          onClose={() => setShowPrompt(false)}
          onSelectPrompt={handleSelectPrompt}
          language={language}
        />
      </div>

      {/* Post-Writing Mood Modal Slide-up */}
      <AnimatePresence>
        {showMoodCheckIn && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center select-none">
            {/* Modal Card */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="w-full max-w-md bg-background p-6 rounded-t-[32px] border-t border-border shadow-[0_-15px_40px_rgba(0,0,0,0.15)] flex flex-col items-center gap-6"
            >
              {/* Subtle top indicator bar */}
              <div className="w-12 h-1 bg-neutral-200 dark:bg-neutral-800 rounded-full mb-1" />

              <div className="text-center flex flex-col gap-1.5">
                <h3 className="text-lg font-bold font-serif text-brand">
                  {language === "id" ? "Sebelum menutup catatan" : "Before you close"}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[280px] leading-relaxed font-sans">
                  {language === "id"
                    ? "Setelah menuangkan pikiranmu di sini, bagaimana perasaanmu sekarang?"
                    : "Now that you've put your thoughts on the page, how are you feeling?"}
                </p>
              </div>

              {/* Mood picker */}
              <MoodSelector
                value={moodAfter}
                onChange={setMoodAfter}
                label={language === "id" ? "Bagaimana perasaanmu sekarang?" : "How do you feel now?"}
                language={language}
              />

              <div className="flex w-full gap-3 mt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowMoodCheckIn(false)}
                  disabled={isSubmitting}
                  className="flex-1 rounded-full font-sans text-xs h-10 border-border dark:border-neutral-800 text-neutral-600 dark:text-neutral-400"
                >
                  {language === "id" ? "Batal" : "Cancel"}
                </Button>
                <Button
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting || !moodAfter}
                  className="flex-1 bg-primary hover:bg-brand-hover dark:bg-brand dark:hover:bg-brand-hover text-primary-foreground rounded-full font-sans text-xs h-10 gap-1.5 shadow-sm"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  {language === "id" ? "Simpan Catatan" : "Save Entry"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
