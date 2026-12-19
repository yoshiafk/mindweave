"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { SubscriptionCard } from "@/components/settings/subscription-card";

function SubscriptionSuccessWatcher() {
  const params = useSearchParams();
  const { updateSession } = useAuth();

  useEffect(() => {
    if (params.get("success") === "true") {
      toast.success("MindWeave Premium is now active on your account.");
      fetch("/api/subscriptions")
        .then((r) => r.json())
        .then((json) => {
          if (json?.success && json.data?.tier) {
            updateSession({
              subscriptionTier: json.data.tier,
              permissions: json.data.permissions,
            });
          }
        })
        .catch(() => {});
    }
  }, [params, updateSession]);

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
