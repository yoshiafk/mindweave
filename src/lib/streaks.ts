export interface RecentRhythmDay {
  date: string; // YYYY-MM-DD
  label: string; // Mon..Sun
  hasEntry: boolean;
  isToday: boolean;
}

export interface WritingRhythmResult {
  current: number;
  longest: number;
  distinctDays: number;
  todayStr: string;
  recentDays: RecentRhythmDay[];
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function toUtcDateString(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseUtcDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getLocalDateString(timeZone: string, now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return toUtcDateString(now);
  }
}

function shiftDateString(dateStr: string, offsetDays: number): string {
  const d = parseUtcDate(dateStr);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return toUtcDateString(d);
}

/**
 * Computes consecutive writing days ("Writing Rhythm"), longest stretch,
 * and a 7-day visual strip using the caller's IANA timezone when available.
 * Includes a +1 day grace anchor so entries stored on tomorrow's UTC date
 * (for users writing ahead of UTC) never collapse their active rhythm to 0.
 */
export function calculateWritingRhythm(
  entryDates: (Date | string)[],
  timeZone = "UTC",
  now: Date = new Date()
): WritingRhythmResult {
  const uniqueSet = new Set(entryDates.map(toUtcDateString));
  const ascending = Array.from(uniqueSet).sort((a, b) => a.localeCompare(b));

  const todayStr = getLocalDateString(timeZone, now);
  const yesterdayStr = shiftDateString(todayStr, -1);
  const tomorrowStr = shiftDateString(todayStr, 1);

  const hasTomorrow = uniqueSet.has(tomorrowStr);
  const hasToday = uniqueSet.has(todayStr);
  const hasYesterday = uniqueSet.has(yesterdayStr);

  const anchorDate = hasTomorrow
    ? tomorrowStr
    : hasToday
      ? todayStr
      : hasYesterday
        ? yesterdayStr
        : null;

  let current = 0;
  if (anchorDate) {
    let cursor = anchorDate;
    while (uniqueSet.has(cursor)) {
      current++;
      cursor = shiftDateString(cursor, -1);
    }
  }

  let longest = 0;
  if (ascending.length > 0) {
    let temp = 1;
    longest = 1;
    for (let i = 1; i < ascending.length; i++) {
      const prev = parseUtcDate(ascending[i - 1]);
      const curr = parseUtcDate(ascending[i]);
      const diffDays = Math.round(
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        temp++;
      } else if (diffDays > 1) {
        temp = 1;
      }
      if (temp > longest) longest = temp;
    }
  }
  if (current > longest) longest = current;

  const stripEndDate = hasTomorrow ? tomorrowStr : todayStr;
  const recentDays: RecentRhythmDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateStr = shiftDateString(stripEndDate, offset);
    const weekday = parseUtcDate(dateStr).getUTCDay();
    recentDays.push({
      date: dateStr,
      label: WEEKDAY_LABELS[weekday],
      hasEntry: uniqueSet.has(dateStr),
      isToday: dateStr === stripEndDate,
    });
  }

  return {
    current,
    longest,
    distinctDays: ascending.length,
    todayStr: stripEndDate,
    recentDays,
  };
}
