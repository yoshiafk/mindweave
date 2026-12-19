import React from "react";

interface MobileShellProps {
  children: React.ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  return (
    <div className="min-h-dvh w-full flex flex-col md:flex-row bg-[#FBF9F4] dark:bg-[#181818] font-sans">
      {children}
    </div>
  );
}
