import React from "react";
import { cn } from "@/lib/utils";

const WIDTH_CLASSES = {
  reading: "max-w-3xl",
  workspace: "max-w-5xl",
  wide: "max-w-7xl 2xl:max-w-[1360px]",
} as const;

interface PageShellProps {
  children: React.ReactNode;
  width?: keyof typeof WIDTH_CLASSES;
  className?: string;
}

export function PageShell({
  children,
  width = "workspace",
  className,
}: PageShellProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 w-full mx-auto",
        WIDTH_CLASSES[width],
        className
      )}
    >
      {children}
    </div>
  );
}
