import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  backHref,
  backLabel = "Go back",
  icon,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {backHref && (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="min-h-11 min-w-11 -ml-2.5 -mt-1 flex items-center justify-center rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          </Link>
        )}
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2">
            {icon && <span className="text-brand shrink-0">{icon}</span>}
            <h1 className="text-2xl font-bold font-serif text-brand leading-tight">
              {title}
            </h1>
          </div>
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </header>
  );
}
