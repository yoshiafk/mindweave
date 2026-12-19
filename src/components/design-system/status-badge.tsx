import React from "react";
import { cn } from "@/lib/utils";

const STATUS_TONES = {
  neutral: "bg-muted text-muted-foreground border-border",
  brand: "bg-brand-soft text-brand border-brand-border",
  warm: "bg-warm-soft text-warm border-warm/25",
  success: "bg-success/12 text-success border-success/25",
  danger: "bg-destructive/12 text-destructive border-destructive/25",
} as const;

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: keyof typeof STATUS_TONES;
  icon?: React.ReactNode;
  className?: string;
}

export function StatusBadge({
  children,
  tone = "neutral",
  icon,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        STATUS_TONES[tone],
        className
      )}
    >
      {icon && <span aria-hidden="true" className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
