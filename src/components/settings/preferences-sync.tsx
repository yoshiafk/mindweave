"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { usePreferences } from "@/hooks/use-preferences";

/**
 * Hydrates persisted text size and theme preference onto the document root.
 */
export function PreferencesSync() {
  const { data: prefs } = usePreferences();
  const { setTheme } = useTheme();
  const lastSyncedTheme = useRef<string | null>(null);

  useEffect(() => {
    if (!prefs) return;
    document.documentElement.setAttribute("data-text-size", prefs.textSize || "medium");
  }, [prefs]);

  useEffect(() => {
    if (!prefs?.theme || prefs.theme === lastSyncedTheme.current) return;
    lastSyncedTheme.current = prefs.theme;
    setTheme(prefs.theme);
  }, [prefs?.theme, setTheme]);

  return null;
}
