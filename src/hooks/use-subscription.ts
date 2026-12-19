"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BillingCycle } from "@/lib/polar";

export interface SubscriptionResponse {
  subscription: {
    id: number;
    subscriptionTier: string;
    status: string;
    billingCycle: string | null;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  tier: string;
  permissions?: string[];
  billingConfigured: boolean;
  plans: {
    monthly: { name: string; price: number; interval: string };
    annual: {
      name: string;
      price: number;
      interval: string;
      monthlyEquivalent: number;
      savingsLabel: string;
    };
  };
}

export function useSubscription() {
  return useQuery<SubscriptionResponse>({
    queryKey: ["subscription"],
    queryFn: async () => {
      const res = await fetch("/api/subscriptions");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load subscription");
      return data.data;
    },
  });
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: async (billingCycle: BillingCycle) => {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingCycle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not start checkout");
      return data.data as { url: string; sessionId: string };
    },
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/subscriptions/cancel", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to cancel subscription");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
    },
  });
}

export function useCustomerPortal() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/subscriptions/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not open billing portal");
      return data.data as { url: string };
    },
  });
}
