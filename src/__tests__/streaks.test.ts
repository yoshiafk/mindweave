import { describe, expect, it } from "vitest";
import { calculateWritingRhythm, getLocalDateString } from "@/lib/streaks";

describe("getLocalDateString", () => {
  it("converts UTC instants into the requested IANA timezone date", () => {
    // 2026-12-19 18:30 UTC is 2026-12-20 01:30 in Asia/Jakarta (UTC+7)
    const now = new Date("2026-12-19T18:30:00.000Z");
    expect(getLocalDateString("UTC", now)).toBe("2026-12-19");
    expect(getLocalDateString("Asia/Jakarta", now)).toBe("2026-12-20");
  });

  it("falls back safely to UTC when timezone is invalid", () => {
    const now = new Date("2026-12-19T12:00:00.000Z");
    expect(getLocalDateString("Invalid/Timezone", now)).toBe("2026-12-19");
  });
});

describe("calculateWritingRhythm", () => {
  it("returns zeros and 7 empty days when there are no entries", () => {
    const now = new Date("2026-12-19T05:00:00.000Z");
    const result = calculateWritingRhythm([], "UTC", now);

    expect(result.current).toBe(0);
    expect(result.longest).toBe(0);
    expect(result.distinctDays).toBe(0);
    expect(result.recentDays).toHaveLength(7);
    expect(result.recentDays.every((d) => !d.hasEntry)).toBe(true);
    expect(result.recentDays[6]).toMatchObject({ date: "2026-12-19", label: "Sat", isToday: true });
  });

  it("counts consecutive stretches and keeps longest across a gap", () => {
    const now = new Date("2026-12-19T05:00:00.000Z");
    const result = calculateWritingRhythm(
      [
        "2026-12-10T00:00:00.000Z",
        "2026-12-11T00:00:00.000Z",
        "2026-12-12T00:00:00.000Z",
        "2026-12-13T00:00:00.000Z",
        "2026-12-17T00:00:00.000Z",
        "2026-12-18T00:00:00.000Z",
        "2026-12-19T00:00:00.000Z",
        "2026-12-19T00:00:00.000Z", // duplicate day should count once
      ],
      "UTC",
      now
    );

    expect(result.current).toBe(3);
    expect(result.longest).toBe(4);
    expect(result.distinctDays).toBe(7);
    expect(result.recentDays.filter((d) => d.hasEntry).map((d) => d.date)).toEqual([
      "2026-12-13",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
    ]);
  });

  it("keeps the active rhythm alive during the yesterday grace window", () => {
    const now = new Date("2026-12-19T05:00:00.000Z");
    const result = calculateWritingRhythm(
      ["2026-12-17T00:00:00.000Z", "2026-12-18T00:00:00.000Z"],
      "UTC",
      now
    );

    expect(result.current).toBe(2);
    expect(result.longest).toBe(2);
  });

  it("handles Asia/Jakarta midnight boundary and UTC+1 tomorrow grace anchor", () => {
    // 2026-12-19 17:30 UTC is 2026-12-20 00:30 in Asia/Jakarta
    const now = new Date("2026-12-19T17:30:00.000Z");

    const withJakartaTz = calculateWritingRhythm(
      ["2026-12-19T00:00:00.000Z", "2026-12-20T00:00:00.000Z"],
      "Asia/Jakarta",
      now
    );
    expect(withJakartaTz.current).toBe(2);
    expect(withJakartaTz.todayStr).toBe("2026-12-20");

    // Even if server only knows UTC, tomorrow's date still counts cleanly
    const withUtcFallback = calculateWritingRhythm(
      ["2026-12-19T00:00:00.000Z", "2026-12-20T00:00:00.000Z"],
      "UTC",
      now
    );
    expect(withUtcFallback.current).toBe(2);
    expect(withUtcFallback.todayStr).toBe("2026-12-20");
  });
});
