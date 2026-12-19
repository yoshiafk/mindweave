"use client";

import React from "react";
import { Bell, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UserPreferencesData, Weekday } from "@/types";
import { triggerHaptic } from "@/lib/haptics";
import type { UpdatePreferencesInput } from "@/lib/validators/preferences";

interface NotificationSettingsProps {
  preferences: UserPreferencesData;
  onUpdate: (patch: UpdatePreferencesInput) => void;
}

const REMINDER_TIMES = [
  { value: "07:00", label: "7:00 AM" },
  { value: "09:00", label: "9:00 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "18:00", label: "6:00 PM" },
  { value: "20:00", label: "8:00 PM" },
  { value: "21:30", label: "9:30 PM" },
  { value: "22:30", label: "10:30 PM" },
];

const STORY_DAYS: { value: Weekday; label: string }[] = [
  { value: "sunday", label: "Sunday" },
  { value: "monday", label: "Monday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
];

export function NotificationSettings({ preferences, onUpdate }: NotificationSettingsProps) {
  return (
    <Card className="rounded-2xl border-border p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4]" />
            Daily Reminders
          </span>
          <span className="text-xs text-muted-foreground">
            Email reminder to pause and reflect
          </span>
        </div>
        <Switch
          checked={preferences.notificationDailyReminder}
          onCheckedChange={(checked) => {
            triggerHaptic("light");
            onUpdate({ notificationDailyReminder: checked });
          }}
        />
      </div>

      {preferences.notificationDailyReminder && (
        <div className="flex items-center justify-between pl-6">
          <span className="text-xs text-muted-foreground">Reminder time</span>
          <Select
            value={preferences.notificationTime}
            onValueChange={(value) => {
              if (value) onUpdate({ notificationTime: value });
            }}
          >
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REMINDER_TIMES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="border-t border-border/60 pt-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-sm font-medium flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4]" />
            Weekly Story Ready
          </span>
          <span className="text-xs text-muted-foreground">
            Notify when your weekly narrative arrives
          </span>
        </div>
        <Switch
          checked={preferences.notificationWeeklyStory}
          onCheckedChange={(checked) => {
            triggerHaptic("light");
            onUpdate({ notificationWeeklyStory: checked });
          }}
        />
      </div>

      {preferences.notificationWeeklyStory && (
        <div className="flex items-center justify-between pl-6">
          <span className="text-xs text-muted-foreground">Story day</span>
          <Select
            value={preferences.weeklyStoryDay}
            onValueChange={(value) => {
              if (value) onUpdate({ weeklyStoryDay: value as Weekday });
            }}
          >
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STORY_DAYS.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </Card>
  );
}
