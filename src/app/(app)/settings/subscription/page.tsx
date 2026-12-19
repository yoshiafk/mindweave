"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { SubscriptionCard } from "@/components/settings/subscription-card";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function SubscriptionSuccessWatcher() {
  const params = useSearchParams();
  const { updateSession } = useAuth();
  const queryClient = useQueryClient();
  const handled = useRef(false);
  const returnedFromCheckout = params.get("success") === "true";

  useEffect(() => {
    if (!returnedFromCheckout || handled.current) return;
    handled.current = true;

    const confirmMembership = async () => {
      const loadingId = toast.loading("Confirming your membership...");

      for (let attempt = 0; attempt < 6; attempt++) {
        try {
          await fetch("/api/subscriptions/sync", { method: "POST" });
          const res = await fetch("/api/subscriptions");
          const json = await res.json();

          if (json?.success && (json.data?.tier === "premium" || json.data?.tier === "master")) {
            await updateSession({
              subscriptionTier: json.data.tier,
              permissions: json.data.permissions,
            });
            await queryClient.invalidateQueries({ queryKey: ["subscription"] });
            toast.success("MindWeave Premium is now active on your account.", { id: loadingId });
            window.history.replaceState(null, "", "/settings/subscription");
            return;
          }
        } catch {
          // Retry on transient network errors.
        }
        await wait(2000);
      }

      toast.info(
        "Your payment went through. Your membership is still being confirmed, so check back in a minute.",
        { id: loadingId, duration: 8000 }
      );
    };

    void confirmMembership();
  }, [returnedFromCheckout, updateSession, queryClient]);

  return null;
}

export default function SubscriptionPage() {
  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-3xl w-full mx-auto">
      <Suspense fallback={null}>
        <SubscriptionSuccessWatcher />
      </Suspense>

      <div className="flex items-center gap-3">
        <Link
          href="/settings"
          className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          aria-label="Back to settings"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h2 className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          Membership
        </h2>
      </div>

      <SubscriptionCard />
    </div>
  );
}
