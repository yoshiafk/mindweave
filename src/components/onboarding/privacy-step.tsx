"use client";

import React from "react";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PrivacyStepProps {
  onNext: () => void;
  onBack: () => void;
}

const PRIVACY_POINTS = [
  "Your journal entries are strictly private to your account",
  "Guided reflections and stories are always optional",
  "We never sell or share your personal writing",
  "Clear your writing or close your account anytime, no questions",
];

export function PrivacyStep({ onNext, onBack }: PrivacyStepProps) {
  return (
    <div className="flex flex-col justify-between min-h-[65vh] gap-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <span className="text-xs font-medium text-muted-foreground">1 of 3</span>
      </div>

      <div className="flex flex-col items-center text-center gap-6 my-auto">
        <div className="w-16 h-16 rounded-full bg-[#436654]/10 border border-[#436654]/20 flex items-center justify-center">
          <Lock aria-hidden="true" className="w-7 h-7 text-[#436654] dark:text-[#A3C2B1]" />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Your words, your space
          </h2>
          <p className="text-xs text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
            Sanctuary comes first. Here is how we honor your privacy.
          </p>
        </div>

        <ul className="flex flex-col gap-3.5 text-left w-full bg-card border border-border rounded-2xl p-5 shadow-xs">
          {PRIVACY_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 text-sm text-foreground/90">
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#436654] dark:text-[#A3C2B1] shrink-0 mt-0.5" />
              <span className="leading-snug">{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          onClick={onNext}
          className="w-full h-12 rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white font-medium shadow-sm"
        >
          I Understand
        </Button>
      </div>
    </div>
  );
}
