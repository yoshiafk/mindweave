"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useCancelSubscription,
  useCustomerPortal,
  useSubscription,
} from "@/hooks/use-subscription";
import { PremiumUpgradeModal } from "@/components/settings/premium-upgrade-modal";

const FREE_LIST = [
  "Daily journaling with mood check-ins and themes",
  "7-day journal archive",
  "Weekly woven story (Third Person)",
  "Gentle writing prompts",
];

const PREMIUM_LIST = [
  "Unlimited journal archive and memory calendar",
  "Gentle reflections after each entry",
  "Emotional patterns after 7 days of writing",
  "All 3 story voices: Third Person, Letter, Chapter",
  "Monthly reflection letter",
  "Download your journal as PDF, TXT, or JSON",
];

export function SubscriptionCard() {
  const { data, isLoading } = useSubscription();
  const cancelSub = useCancelSubscription();
  const portal = useCustomerPortal();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const tier = data?.tier || "free";
  const isPremium = tier === "premium" || tier === "master";
  const sub = data?.subscription;

  const handleCancel = async () => {
    try {
      await cancelSub.mutateAsync();
      toast.success("Your membership will end at the close of this billing period.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel");
    }
  };

  const handlePortal = async () => {
    try {
      const { url } = await portal.mutateAsync();
      if (url) window.location.href = url;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open portal");
    }
  };

  if (isLoading) {
    return (
      <Card className="rounded-2xl border-border p-6 flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="rounded-2xl border-border p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
              Your Membership
            </span>
            <h3 className="text-lg font-bold font-serif capitalize">
              {tier}
            </h3>
          </div>
          <Badge variant={isPremium ? "default" : "secondary"} className="capitalize">
            {sub?.cancelAtPeriodEnd ? "Cancelling" : sub?.status || "Active"}
          </Badge>
        </div>

        {sub?.currentPeriodEnd && (
          <p className="text-xs text-muted-foreground">
            {sub.cancelAtPeriodEnd ? "Access ends on " : "Renews on "}
            {format(new Date(sub.currentPeriodEnd), "MMMM d, yyyy")}
          </p>
        )}

        <ul className="flex flex-col gap-2 pt-2 border-t border-border/60">
          {(isPremium ? PREMIUM_LIST : FREE_LIST).map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-foreground/90">
              <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#436654] dark:text-[#A3C2B1] shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {isPremium && tier === "premium" && (
          <div className="flex flex-col gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePortal}
              disabled={portal.isPending}
              className="rounded-xl text-xs h-9 gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Manage Membership
            </Button>
            {!sub?.cancelAtPeriodEnd && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                disabled={cancelSub.isPending}
                className="rounded-xl text-xs h-8 text-muted-foreground hover:text-destructive"
              >
                End Membership
              </Button>
            )}
          </div>
        )}
      </Card>

      {!isPremium && (
        <Card className="rounded-2xl border-[#B8A9C9]/50 bg-gradient-to-br from-[#4A5B7C]/5 to-[#B8A9C9]/15 p-5 flex flex-col gap-3">
          <h3 className="text-base font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            Deeper reflection tools
          </h3>
          <ul className="flex flex-col gap-1.5">
            {PREMIUM_LIST.map((item) => (
              <li key={item} className="flex items-start gap-2 text-xs text-foreground/85">
                <Check aria-hidden="true" className="w-3.5 h-3.5 text-[#4A5B7C] dark:text-[#8FA1C4] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Button
            onClick={() => setUpgradeOpen(true)}
            className="w-full rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-11 text-xs mt-1"
          >
            See Premium Options
          </Button>
        </Card>
      )}

      <PremiumUpgradeModal open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}
