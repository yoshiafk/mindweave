"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Mail, X } from "lucide-react";
import { toast } from "sonner";

/**
 * Calm, dismissible reminder for soft-verified users until they confirm their email address.
 */
export function EmailVerificationBanner() {
  const { data: session, status } = useSession();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (
    status !== "authenticated" ||
    !session?.user ||
    session.user.isVerified ||
    dismissed
  ) {
    return null;
  }

  async function handleResend() {
    if (sending || cooldown > 0) return;
    setSending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        alreadyVerified?: boolean;
      };
      if (res.ok) {
        toast.success(
          data.message || "A new confirmation link has been sent to your email."
        );
        if (data.alreadyVerified) {
          setDismissed(true);
        } else {
          setCooldown(60);
        }
      } else {
        toast.error(
          data.message || "Please wait a moment before requesting another link."
        );
      }
    } catch {
      toast.error("Could not send a confirmation email right now.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      role="status"
      className="w-full bg-brand-soft/65 border-b border-brand-border px-4 py-2 text-xs sm:text-sm text-foreground flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Mail aria-hidden="true" className="w-4 h-4 text-brand shrink-0" />
        <span className="truncate">
          Confirm your email to receive weekly story notes and account alerts.
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleResend}
          disabled={sending || cooldown > 0}
          className="text-xs font-semibold text-brand underline underline-offset-4 hover:opacity-80 disabled:opacity-50 min-h-9 px-2 inline-flex items-center"
        >
          {sending
            ? "Sending..."
            : cooldown > 0
              ? `Sent (${cooldown}s)`
              : "Resend link"}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss email reminder"
          className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <X aria-hidden="true" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
