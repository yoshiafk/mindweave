"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";
import { toast } from "sonner";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface VoiceRecorderButtonProps {
  language?: "en" | "id";
  disabled?: boolean;
  onTranscribed: (text: string) => void;
}

const MAX_RECORDING_SECONDS = 180; // 3 minutes

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "";
}

function formatSeconds(total: number): string {
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VoiceRecorderButton({
  language = "en",
  disabled = false,
  onTranscribed,
}: VoiceRecorderButtonProps) {
  const [status, setStatus] = useState<"idle" | "recording" | "transcribing">("idle");
  const [elapsed, setElapsed] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const stopOnUnmountRef = useRef(false);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const releaseStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopOnUnmountRef.current = true;
      stopTimer();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore stop errors during unmount.
        }
      }
      releaseStream();
    };
  }, []);

  const uploadAudio = async (blob: Blob) => {
    if (blob.size === 0) {
      setStatus("idle");
      return;
    }

    setStatus("transcribing");
    try {
      const formData = new FormData();
      const extension = blob.type.includes("mp4") ? "m4a" : "webm";
      formData.append("audio", blob, `voice-note.${extension}`);
      formData.append("language", language);

      const res = await fetch("/api/ai/transcribe", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        toast.error(
          json.message ||
            (language === "id"
              ? "Gagal mengubah rekaman menjadi teks."
              : "Could not transcribe that voice note.")
        );
        return;
      }

      const text = typeof json.data?.text === "string" ? json.data.text.trim() : "";
      if (text) {
        triggerHaptic("success");
        onTranscribed(text);
        toast.success(
          language === "id"
            ? "Rekaman suara ditambahkan ke catatan."
            : "Voice note added to your entry."
        );
      }
    } catch {
      toast.error(
        language === "id"
          ? "Gagal mengunggah rekaman. Periksa koneksi."
          : "Could not upload voice note. Please try again."
      );
    } finally {
      setStatus("idle");
      setElapsed(0);
    }
  };

  const stopRecording = () => {
    stopTimer();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      releaseStream();
      setStatus("idle");
      setElapsed(0);
    }
  };

  const startRecording = async () => {
    if (disabled || status !== "idle") return;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      toast.error(
        language === "id"
          ? "Browser ini belum mendukung rekaman suara."
          : "Voice recording is not supported in this browser."
      );
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      toast.error(
        language === "id"
          ? "Perangkat ini belum mendukung perekam audio."
          : "Audio recording is not available on this device."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalMime });
        chunksRef.current = [];
        releaseStream();
        if (!stopOnUnmountRef.current) {
          void uploadAudio(blob);
        }
      };

      recorder.start(250);
      triggerHaptic("light");
      setStatus("recording");
      setElapsed(0);

      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch {
      releaseStream();
      toast.error(
        language === "id"
          ? "Izin mikrofon ditolak. Aktifkan izin mikrofon untuk merekam."
          : "Microphone access was denied. Enable it in browser settings to record."
      );
    }
  };

  if (status === "transcribing") {
    return (
      <div
        className="min-h-11 px-3 rounded-full flex items-center gap-1.5 text-[11px] font-medium text-brand bg-brand-soft/70 border border-brand/25"
        role="status"
        aria-live="polite"
      >
        <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
        <span className="hidden sm:inline">
          {language === "id" ? "Menulis..." : "Transcribing..."}
        </span>
      </div>
    );
  }

  if (status === "recording") {
    return (
      <button
        type="button"
        onClick={stopRecording}
        aria-label={language === "id" ? "Hentikan rekaman suara" : "Stop voice recording"}
        className="min-h-11 px-3 rounded-full flex items-center gap-2 text-[11px] font-semibold bg-destructive/12 text-destructive border border-destructive/30 hover:bg-destructive/18 transition-colors touch-manipulation"
      >
        <span className="w-2 h-2 rounded-full bg-destructive animate-pulse motion-reduce:animate-none" />
        <span className="tabular-nums">{formatSeconds(elapsed)}</span>
        <Square aria-hidden="true" className="w-3 h-3 fill-current" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={startRecording}
      disabled={disabled}
      aria-label={language === "id" ? "Rekam catatan suara" : "Record voice note"}
      title={language === "id" ? "Rekam suara" : "Record voice note"}
      className={cn(
        "min-h-11 min-w-11 flex items-center justify-center rounded-full text-muted-foreground hover:text-brand hover:bg-brand-soft/60 transition-colors touch-manipulation disabled:opacity-40"
      )}
    >
      <Mic aria-hidden="true" className="w-4 h-4" />
    </button>
  );
}
