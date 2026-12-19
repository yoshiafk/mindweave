"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun, Type } from "lucide-react";
import { Card } from "@/components/ui/card";
import { triggerHaptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import type { TextSize, ThemePreference, UserPreferencesData } from "@/types";
import type { UpdatePreferencesInput } from "@/lib/validators/preferences";

interface AppearanceSettingsProps {
  preferences: UserPreferencesData;
  onUpdate: (patch: UpdatePreferencesInput) => void;
}

const THEMES: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const TEXT_SIZES: { value: TextSize; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export function AppearanceSettings({ preferences, onUpdate }: AppearanceSettingsProps) {
  const { setTheme } = useTheme();

  const handleTheme = (theme: ThemePreference) => {
    triggerHaptic("light");
    setTheme(theme);
    onUpdate({ theme });
  };

  const handleTextSize = (textSize: TextSize) => {
    triggerHaptic("light");
    document.documentElement.setAttribute("data-text-size", textSize);
    onUpdate({ textSize });
  };

  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Theme</span>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map(({ value, label, icon: Icon }) => {
            const active = preferences.theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleTheme(value)}
                className={cn(
                  "flex flex-col items-center gap-1.5 py-2.5 rounded-xl border text-xs font-medium transition-all duration-150 active:scale-[0.97] touch-manipulation",
                  active
                    ? "bg-[#4A5B7C]/10 border-[#4A5B7C] text-[#4A5B7C] dark:bg-[#8FA1C4]/15 dark:border-[#8FA1C4] dark:text-[#8FA1C4]"
                    : "border-border text-muted-foreground hover:border-[#4A5B7C]/40"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border/60 pt-3 flex flex-col gap-2">
        <span className="text-sm font-medium flex items-center gap-1.5">
          <Type className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4]" />
          Text Size
        </span>
        <div className="grid grid-cols-3 gap-2">
          {TEXT_SIZES.map(({ value, label }) => {
            const active = preferences.textSize === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleTextSize(value)}
                className={cn(
                  "py-2 rounded-xl border text-xs font-medium transition-all duration-150 active:scale-[0.97] touch-manipulation",
                  active
                    ? "bg-[#4A5B7C]/10 border-[#4A5B7C] text-[#4A5B7C] dark:bg-[#8FA1C4]/15 dark:border-[#8FA1C4] dark:text-[#8FA1C4]"
                    : "border-border text-muted-foreground hover:border-[#4A5B7C]/40"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
