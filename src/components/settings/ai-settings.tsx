"use client";

import React from "react";
import { Globe, Lock, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { PERMISSIONS } from "@/config/permissions";
import {
  AI_LEVELS,
  AI_LEVEL_CONFIG,
  JOURNAL_LANGUAGES,
  JOURNAL_LANGUAGE_CONFIG,
  type AiLevel,
  type JournalLanguage,
  type UserPreferencesData,
} from "@/types";
import { triggerHaptic } from "@/lib/haptics";
import type { UpdatePreferencesInput } from "@/lib/validators/preferences";

interface AiSettingsProps {
  preferences: UserPreferencesData;
  onUpdate: (patch: UpdatePreferencesInput) => void;
}

export function AiSettings({ preferences, onUpdate }: AiSettingsProps) {
  const { hasPermission } = useAuth();
  const canReflect = hasPermission(PERMISSIONS.RECEIVE_AI_REFLECTIONS);
  const canInsights = hasPermission(PERMISSIONS.VIEW_PATTERN_INSIGHTS);
  const isMinimal = preferences.aiInvolvementLevel === "minimal";
  const preferredLanguage: JournalLanguage = preferences.preferredLanguage ?? "auto";

  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <Globe className="w-4 h-4 text-brand" />
            Journal &amp; AI Language
          </div>
          <p className="text-xs text-muted-foreground">
            {JOURNAL_LANGUAGE_CONFIG[preferredLanguage].description}
          </p>
        </div>
        <Select
          value={preferredLanguage}
          onValueChange={(value) => {
            if (value) {
              triggerHaptic("light");
              onUpdate({ preferredLanguage: value as JournalLanguage });
            }
          }}
        >
          <SelectTrigger className="w-44 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {JOURNAL_LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {JOURNAL_LANGUAGE_CONFIG[lang].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border-t border-border/60 pt-3 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <Sparkles className="w-4 h-4 text-brand" />
            Guidance Level
          </div>
          <p className="text-xs text-muted-foreground">
            {AI_LEVEL_CONFIG[preferences.aiInvolvementLevel]?.description}
          </p>
        </div>
        <Select
          value={preferences.aiInvolvementLevel}
          onValueChange={(value) => {
            if (value) onUpdate({ aiInvolvementLevel: value as AiLevel });
          }}
        >
          <SelectTrigger className="w-32 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AI_LEVELS.map((level) => (
              <SelectItem key={level} value={level}>
                {AI_LEVEL_CONFIG[level].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border-t border-border/60 pt-3 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm flex items-center gap-1.5">
              Entry Reflections
              {!canReflect && <Lock className="w-3 h-3 text-muted-foreground" />}
            </span>
            <span className="text-xs text-muted-foreground">
              A quiet note after you save an entry
            </span>
          </div>
          <Switch
            checked={!isMinimal && canReflect && preferences.enableReflectiveResponses}
            disabled={isMinimal || !canReflect}
            onCheckedChange={(checked) => {
              triggerHaptic("light");
              onUpdate({ enableReflectiveResponses: checked });
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm flex items-center gap-1.5">
              Emotional Patterns
              {!canInsights && <Lock className="w-3 h-3 text-muted-foreground" />}
            </span>
            <span className="text-xs text-muted-foreground">
              Notice recurring triggers and what brings relief
            </span>
          </div>
          <Switch
            checked={!isMinimal && canInsights && preferences.enablePatternInsights}
            disabled={isMinimal || !canInsights}
            onCheckedChange={(checked) => {
              triggerHaptic("light");
              onUpdate({ enablePatternInsights: checked });
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-sm">Gentle Prompts</span>
            <span className="text-xs text-muted-foreground">
              Offer a quiet question when you pause writing
            </span>
          </div>
          <Switch
            checked={!isMinimal && preferences.enableWritingPrompts}
            disabled={isMinimal}
            onCheckedChange={(checked) => {
              triggerHaptic("light");
              onUpdate({ enableWritingPrompts: checked });
            }}
          />
        </div>
      </div>
    </Card>
  );
}
