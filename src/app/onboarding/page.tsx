"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { WelcomeStep } from "@/components/onboarding/welcome-step";
import { PrivacyStep } from "@/components/onboarding/privacy-step";
import { AiLevelStep } from "@/components/onboarding/ai-level-step";
import { JourneyReasonStep } from "@/components/onboarding/journey-reason-step";
import type { AiLevel, JourneyReason } from "@/types";

export default function OnboardingPage() {
  const { user, updateSession } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState(0);
  const [aiLevel, setAiLevel] = useState<AiLevel>("moderate");
  const [journeyReason, setJourneyReason] = useState<JourneyReason | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleComplete = async (skip = false) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    let redirecting = false;
    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiInvolvementLevel: aiLevel,
          journeyReason: skip ? null : journeyReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not complete onboarding");
      }

      if (!data.sessionUpdated) {
        await updateSession({ onboardingCompleted: true });
      }
      redirecting = true;
      toast.success("Welcome to MindWeave. Your space is ready.");
      // Full navigation ensures proxy sees the updated onboardingCompleted cookie immediately.
      window.location.replace("/journal");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong";
      toast.error(message);
    } finally {
      if (!redirecting) setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md mx-auto">
        {step > 0 && (
          <div className="w-full h-1 bg-muted rounded-full mb-6 overflow-hidden">
            <motion.div
              className="h-full bg-primary dark:bg-brand rounded-full"
              initial={false}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: "easeInOut" }}
            />
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.12, ease: "easeOut" }}
          >
            {step === 0 && (
              <WelcomeStep userName={user?.name} onNext={() => setStep(1)} />
            )}
            {step === 1 && (
              <PrivacyStep onNext={() => setStep(2)} onBack={() => setStep(0)} />
            )}
            {step === 2 && (
              <AiLevelStep
                value={aiLevel}
                onChange={setAiLevel}
                onNext={() => setStep(3)}
                onBack={() => setStep(1)}
              />
            )}
            {step === 3 && (
              <JourneyReasonStep
                value={journeyReason}
                onChange={setJourneyReason}
                onComplete={handleComplete}
                onBack={() => setStep(2)}
                isSubmitting={isSubmitting}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
