"use client";

import React, { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCreateCheckout } from "@/hooks/use-subscription";
import { cn } from "@/lib/utils";
import type { BillingCycle } from "@/lib/polar";

interface PremiumUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BENEFITS = [
  "Unlimited journal archive and memory calendar",
  "Gentle reflections after each entry",
  "Emotional patterns after 7 days of writing",
  "All 3 story voices: Third Person, Letter, Chapter",
  "Monthly reflection letter",
  "Download your journal as PDF, TXT, or JSON",
];

export function PremiumUpgradeModal({ open, onOpenChange }: PremiumUpgradeModalProps) {
  const [selected, setSelected] = useState<BillingCycle>("annual");
  const checkout = useCreateCheckout();

  const handleCheckout = async () => {
    try {
      const { url } = await checkout.mutateAsync(selected);
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start checkout");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-sm p-6 gap-5">
        <DialogHeader className="text-center items-center">
          <DialogTitle className="font-serif text-xl text-[#4A5B7C] dark:text-[#8FA1C4]">
            MindWeave Premium
          </DialogTitle>
          <DialogDescription className="text-xs">
            Deeper reflection tools, optional and easy to cancel anytime.
          </DialogDescription>
        </DialogHeader>

        <ul className="flex flex-col gap-2">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-start gap-2.5 text-xs text-foreground/90">
              <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#436654] dark:text-[#A3C2B1] shrink-0 mt-0.5" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setSelected("annual")}
            className={cn(
              "w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between",
              selected === "annual"
                ? "bg-[#4A5B7C]/8 border-[#4A5B7C] dark:bg-[#8FA1C4]/10 dark:border-[#8FA1C4]"
                : "border-border"
            )}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">Annual</span>
                <Badge variant="secondary" className="text-[10px] py-0 px-2">
                  Save 33%
                </Badge>
              </div>
              <span className="text-[11px] text-muted-foreground">$3.33 / month</span>
            </div>
            <span className="text-base font-bold font-serif">$39.99</span>
          </button>

          <button
            type="button"
            onClick={() => setSelected("monthly")}
            className={cn(
              "w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between",
              selected === "monthly"
                ? "bg-[#4A5B7C]/8 border-[#4A5B7C] dark:bg-[#8FA1C4]/10 dark:border-[#8FA1C4]"
                : "border-border"
            )}
          >
            <div>
              <span className="text-sm font-semibold">Monthly</span>
              <div className="text-[11px] text-muted-foreground">Billed monthly</div>
            </div>
            <span className="text-base font-bold font-serif">$4.99</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            onClick={handleCheckout}
            disabled={checkout.isPending}
            className="w-full h-11 rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white font-medium gap-2"
          >
            {checkout.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Start 7-Day Free Trial
          </Button>
          <p className="text-[10px] text-center text-muted-foreground">
            7-day free trial • Cancel anytime
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs text-muted-foreground"
          >
            Continue with Free
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
