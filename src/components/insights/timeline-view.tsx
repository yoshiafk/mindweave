"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEntries } from "@/hooks/use-entries";
import { stripHtmlToText } from "@/lib/sanitize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MOOD_CONFIG, type JournalEntry, type Mood } from "@/types";
import { MoodIllustration } from "@/components/shared/mood-illustration";

export function TimelineView() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const startStr = format(startOfMonth(month), "yyyy-MM-dd");
  const endStr = format(endOfMonth(month), "yyyy-MM-dd");

  const { data } = useEntries({
    startDate: startStr,
    endDate: endStr,
    limit: 50,
    sort: "asc",
  });

  const entriesByDate = useMemo(() => {
    const map = new Map<string, JournalEntry>();
    const list: JournalEntry[] = data?.data || [];
    list.forEach((entry) => {
      const key = new Date(entry.entryDate).toISOString().slice(0, 10);
      map.set(key, entry);
    });
    return map;
  }, [data]);

  const days = eachDayOfInterval({
    start: startOfMonth(month),
    end: endOfMonth(month),
  });
  const leadingBlanks = getDay(startOfMonth(month));

  const lastMonthSameDay = format(subMonths(new Date(), 1), "yyyy-MM-dd");
  const lookingBack = entriesByDate.get(lastMonthSameDay);

  return (
    <div className="flex flex-col gap-5">
      <Card className="rounded-2xl border-border p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <h3 className="text-sm font-semibold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
            {format(month, "MMMM yyyy")}
          </h3>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground font-medium">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} className="h-10" />
          ))}

          {days.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const entry = entriesByDate.get(key);
            const mood = (entry?.moodAfter || entry?.moodBefore) as Mood | undefined;
            const cfg = mood ? MOOD_CONFIG[mood] : null;

            return (
              <button
                key={key}
                type="button"
                disabled={!entry}
                onClick={() => entry && setSelectedEntry(entry)}
                className="h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs transition-colors hover:bg-muted/60 disabled:opacity-60"
              >
                <span className="text-[11px] leading-none">{format(day, "d")}</span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: cfg ? cfg.cssVar : "transparent",
                    border: entry && !cfg ? "1px solid var(--primary)" : undefined,
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-2 border-t border-border/50">
          {Object.entries(MOOD_CONFIG).map(([key, cfg]) => (
            <span key={key} className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.cssVar }} />
              {cfg.label}
            </span>
          ))}
        </div>
      </Card>

      {lookingBack && (
        <Card className="rounded-2xl border-[#B8A9C9]/40 bg-[#B8A9C9]/[0.08] p-4 flex flex-col gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4A5B7C] dark:text-[#8FA1C4]">
            On This Day Last Month
          </span>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {stripHtmlToText(lookingBack.entryText)}
          </p>
          <Link
            href={`/journal/${lookingBack.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5B7C] dark:text-[#8FA1C4] pt-1"
          >
            Read entry <ArrowRight className="w-3 h-3" />
          </Link>
        </Card>
      )}

      <Sheet open={!!selectedEntry} onOpenChange={(open) => !open && setSelectedEntry(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl max-w-md mx-auto p-6">
          {selectedEntry && (
            <div className="flex flex-col gap-3">
              <SheetHeader>
                <SheetTitle className="font-serif text-lg">
                  {format(new Date(selectedEntry.entryDate), "EEEE, MMMM d, yyyy")}
                </SheetTitle>
                <SheetDescription className="text-xs">
                  {selectedEntry.moodBefore && MOOD_CONFIG[selectedEntry.moodBefore as Mood] ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MoodIllustration mood={selectedEntry.moodBefore as Mood} size="xs" />
                      <span>{MOOD_CONFIG[selectedEntry.moodBefore as Mood].label}</span>
                    </span>
                  ) : (
                    "Journal entry"
                  )}
                </SheetDescription>
              </SheetHeader>
              <p className="text-sm text-foreground/85 line-clamp-5 leading-relaxed">
                {stripHtmlToText(selectedEntry.entryText)}
              </p>
              <Button
                nativeButton={false}
                render={<Link href={`/journal/${selectedEntry.id}`} />}
                className="rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-10 mt-1"
              >
                Open Full Entry
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
