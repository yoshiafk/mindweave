"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useSession } from "next-auth/react";
import { Moon, Sun } from "lucide-react";
import { useUpdatePreferences } from "@/hooks/use-preferences";
import { triggerHaptic } from "@/lib/haptics";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { status } = useSession();
  const updatePreferences = useUpdatePreferences();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Wait until client hydration to avoid theme icon mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleToggle = () => {
    const nextTheme = isDark ? "light" : "dark";
    triggerHaptic("light");
    setTheme(nextTheme);
    if (status === "authenticated") {
      updatePreferences.mutate({ theme: nextTheme });
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
    >
      {isDark ? (
        <Sun aria-hidden="true" className="w-4 h-4" />
      ) : (
        <Moon aria-hidden="true" className="w-4 h-4" />
      )}
    </button>
  );
}
