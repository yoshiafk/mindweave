"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";

interface WelcomeStepProps {
  userName?: string | null;
  onNext: () => void;
}

export function WelcomeStep({ userName, onNext }: WelcomeStepProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex flex-col items-center justify-center text-center min-h-[60vh] gap-8 px-2">
      <motion.div
        initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4A5B7C]/15 to-[#B8A9C9]/25 border border-[#4A5B7C]/15 flex items-center justify-center"
      >
        <MindWeaveMark size="lg" />
      </motion.div>

      <div className="flex flex-col gap-3">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium">
          {userName ? `Welcome, ${userName.split(" ")[0]}` : "Welcome to"}
        </p>
        <h1 className="text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4] tracking-tight">
          MindWeave
        </h1>
        <p className="text-sm text-muted-foreground max-w-[280px] leading-relaxed mx-auto">
          Your safe space to write, reflect, and weave your thoughts into stories of healing.
        </p>
      </div>

      <Button
        onClick={onNext}
        className="w-full max-w-[260px] h-12 rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white font-medium shadow-sm"
      >
        Begin Setup
      </Button>
    </div>
  );
}
