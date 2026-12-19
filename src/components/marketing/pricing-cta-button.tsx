"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

interface PricingCtaButtonProps {
  tier: "free" | "premium";
}

export function PricingCtaButton({ tier }: PricingCtaButtonProps) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const currentTier = session?.user?.subscriptionTier;
  const isPremium = currentTier === "premium" || currentTier === "master";

  if (tier === "free") {
    return (
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link href={isAuthenticated ? "/journal" : "/register"} />}
        className="w-full rounded-xl h-11"
      >
        {isAuthenticated ? "Go to Journal" : "Start Free Account"}
      </Button>
    );
  }

  return (
    <Button
      nativeButton={false}
      render={
        <Link href={isAuthenticated ? "/settings/subscription" : "/register"} />
      }
      className="w-full rounded-xl h-11 bg-primary hover:bg-brand-hover text-primary-foreground"
    >
      {isAuthenticated
        ? isPremium
          ? "Manage Membership"
          : "Upgrade in Settings"
        : "Start 7-Day Free Trial"}
    </Button>
  );
}
