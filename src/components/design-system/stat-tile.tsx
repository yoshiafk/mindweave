import React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  default: "text-foreground",
  brand: "text-brand",
  warm: "text-warm",
} as const;

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  detail?: string;
  tone?: keyof typeof TONE_CLASSES;
  className?: string;
}

export function StatTile({
  label,
  value,
  detail,
  tone = "brand",
  className,
}: StatTileProps) {
  return (
    <Card
      className={cn(
        "rounded-2xl border-border bg-card p-4 flex flex-col gap-1 shadow-none",
        className
      )}
    >
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-2xl font-bold font-serif tabular-nums leading-tight",
          TONE_CLASSES[tone]
        )}
      >
        {value}
      </span>
      {detail && (
        <span className="text-[11px] text-muted-foreground">{detail}</span>
      )}
    </Card>
  );
}
