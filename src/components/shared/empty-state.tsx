import React from "react";
import { Feather } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = <Feather className="w-8 h-8 text-brand stroke-[1.5]" />,
  title = "A quiet space awaits",
  description = "Take a gentle breath and put your thoughts into words. Even a few lines can help organize the mind.",
  actionText,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 py-16 animate-fade-in select-none">
      <div className="relative mb-6 flex items-center justify-center w-16 h-16 rounded-full bg-surface-sunken border border-border/70">
        {icon}
      </div>
      
      <h3 className="text-lg font-semibold font-serif text-brand mb-2 leading-snug">
        {title}
      </h3>
      
      <p className="text-xs text-muted-foreground max-w-[280px] leading-relaxed mb-6 font-sans">
        {description}
      </p>

      {actionText && onAction && (
        <Button
          onClick={onAction}
          className="bg-primary hover:bg-brand-hover dark:bg-brand dark:hover:bg-brand-hover text-white dark:text-neutral-900 rounded-full font-sans text-xs px-6 py-2 h-auto shadow-sm transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
        >
          {actionText}
        </Button>
      )}
    </div>
  );
}
