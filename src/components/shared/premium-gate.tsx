"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { PremiumUpgradeModal } from "@/components/settings/premium-upgrade-modal";
import type { Permission } from "@/config/permissions";

interface PremiumGateProps {
  permission: Permission;
  feature: string;
  description?: string;
  children: React.ReactNode;
  fallbackPreview?: React.ReactNode;
}

export function PremiumGate({
  permission,
  feature,
  description,
  children,
  fallbackPreview,
}: PremiumGateProps) {
  const { hasPermission, isLoading } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  if (isLoading) {
    return null;
  }

  if (hasPermission(permission)) {
    return <>{children}</>;
  }

  return (
    <div className="relative rounded-2xl border border-[#B8A9C9]/40 bg-gradient-to-br from-[#4A5B7C]/[0.04] to-[#B8A9C9]/[0.08] p-5 flex flex-col gap-3">
      {fallbackPreview && (
        <div className="opacity-35 blur-[2px] pointer-events-none select-none mb-1">
          {fallbackPreview}
        </div>
      )}
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[#4A5B7C]/10 dark:bg-[#8FA1C4]/15 flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4]" />
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-semibold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
              {feature}
            </h4>
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#B8A9C9]/25 text-[#4A5B7C] dark:text-[#D5CBE0]">
              Premium
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {description || `Explore MindWeave Premium to include ${feature.toLowerCase()}.`}
          </p>
          <div className="mt-2">
            <Button
              size="sm"
              onClick={() => setModalOpen(true)}
              className="rounded-full bg-[#4A5B7C] hover:bg-[#3A4A68] text-white text-xs h-11 px-5"
            >
              Explore Premium
            </Button>
          </div>
        </div>
      </div>

      <PremiumUpgradeModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
