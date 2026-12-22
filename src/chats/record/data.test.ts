import { describe, expect, it } from "vitest";
import metrics from "../data/metrics.json";
import type { AnalysisResult } from "../lib/types";
import { buildAlmanac, hourLabel, longDate } from "./data";

const almanac = buildAlmanac(metrics as unknown as AnalysisResult);

describe("buildAlmanac", () => {
  it("covers every calendar day between the first and last message", () => {
    expect(almanac.days[0].date).toBe("2025-08-03");
    expect(almanac.days.at(-1)?.date).toBe("2026-07-23");
    expect(almanac.days.every((d, i) => d.index === i)).toBe(true);
  });

  it("agrees with the precomputed totals", () => {
    expect(almanac.days.reduce((sum, d) => sum + d.count, 0)).toBe(almanac.totalMessages);
    expect(almanac.chatDays).toBe(metrics.streak.totalChatDays);
    expect(almanac.days.filter((d) => d.inStreak)).toHaveLength(almanac.streak.length);
  });

  it("finds the busiest day and the peak hour", () => {
    expect(almanac.busiestDay.date).toBe("2025-08-14");
    expect(almanac.peakHour).toBe(23);
  });
});

describe("formatting", () => {
  it("formats dates and hours", () => {
    expect(longDate("2025-08-14")).toBe("14 August 2025");
    expect(hourLabel(0)).toBe("12 AM");
    expect(hourLabel(23)).toBe("11 PM");
  });
});
