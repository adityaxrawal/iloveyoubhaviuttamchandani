import type { AnalysisResult } from "../lib/types";

/** One calendar day of the chat, including days with no messages. */
export interface Day {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  /** Position in the whole range, 0 = the first day. */
  index: number;
  inStreak: boolean;
}

export interface HourPoint {
  hour: number;
  him: number;
  her: number;
}

export interface Almanac {
  him: string;
  her: string;
  totalMessages: number;
  startDate: string;
  endDate: string;
  days: Day[];
  chatDays: number;
  busiestDay: Day;
  hours: HourPoint[];
  peakHour: number;
  /** Share of all messages sent between 10 PM and 2 AM, 0–1. */
  lateShare: number;
  streak: { length: number; start: string; end: string };
  replySeconds: { him: number; her: number };
  firstToText: { him: number; her: number };
  messages: { him: number; her: number };
  loveYou: number;
  missYou: number;
  goodMorning: number;
  photos: number;
  kisses: { him: number; her: number };
  laughs: { him: number; her: number };
  longestMessage: { length: number; date: string };
  words: { him: Record<string, number>; her: Record<string, number> };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Local-date-safe YYYY-MM-DD for a UTC midnight timestamp. */
function isoDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function dayMs(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

function emojiCount(list: { emoji: string; count: number }[] | undefined, emoji: string): number {
  return list?.find((e) => e.emoji === emoji)?.count ?? 0;
}

function wordCounts(
  ...lists: ([string, number][] | undefined)[]
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const list of lists) for (const [word, n] of list ?? []) out[word] = Math.max(out[word] ?? 0, n);
  return out;
}

/** Shapes the precomputed chat metrics into what the almanac draws. */
export function buildAlmanac(data: AnalysisResult): Almanac {
  const him = data.meta.senderA;
  const her = data.meta.senderB;

  const start = dayMs(data.calendar.startDate.slice(0, 10));
  const end = dayMs(data.calendar.endDate.slice(0, 10));
  const streakStart = dayMs(data.streak.bestStart);
  const streakEnd = dayMs(data.streak.bestEnd);

  const days: Day[] = [];
  for (let ms = start, index = 0; ms <= end; ms += DAY_MS, index++) {
    const date = isoDay(ms);
    days.push({
      date,
      index,
      count: data.calendar.days[date] ?? 0,
      inStreak: ms >= streakStart && ms <= streakEnd,
    });
  }
  const busiestDay = days.reduce((best, d) => (d.count > best.count ? d : best), days[0]);

  const himHours = data.timeOfDay.hourCountsBySender[him] ?? {};
  const herHours = data.timeOfDay.hourCountsBySender[her] ?? {};
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    him: himHours[hour] ?? 0,
    her: herHours[hour] ?? 0,
  }));
  const peakHour = hours.reduce((best, h) => (h.him + h.her > best.him + best.her ? h : best), hours[0]).hour;

  const late = hours
    .filter((h) => h.hour >= 22 || h.hour < 2)
    .reduce((sum, h) => sum + h.him + h.her, 0);
  const lateShare = late / hours.reduce((sum, h) => sum + h.him + h.her, 0);

  const phrases = data.vocabulary.phraseCounts;
  const emojis = data.vocabulary.emojisBySender;

  return {
    him,
    her,
    totalMessages: data.meta.totalMessages,
    startDate: isoDay(start),
    endDate: isoDay(end),
    days,
    chatDays: days.filter((d) => d.count > 0).length,
    busiestDay,
    hours,
    peakHour,
    lateShare,
    streak: { length: data.streak.maxStreak, start: data.streak.bestStart, end: data.streak.bestEnd },
    replySeconds: {
      him: Math.round((data.responseTime.medianMinutes[him] ?? 0) * 60),
      her: Math.round((data.responseTime.medianMinutes[her] ?? 0) * 60),
    },
    firstToText: {
      him: data.initiator.dailyFirst[him] ?? 0,
      her: data.initiator.dailyFirst[her] ?? 0,
    },
    messages: {
      him: data.receipts.senderCounts[him] ?? 0,
      her: data.receipts.senderCounts[her] ?? 0,
    },
    loveYou: phrases["i love you"] ?? data.receipts.loveYouCount,
    missYou: phrases["i miss you"] ?? 0,
    goodMorning: phrases["good morning"] ?? 0,
    photos: data.receipts.photosShared,
    kisses: { him: emojiCount(emojis[him], "😘"), her: emojiCount(emojis[her], "😘") },
    laughs: { him: emojiCount(emojis[him], "😂"), her: emojiCount(emojis[her], "😂") },
    longestMessage: {
      length: data.messageShape.longestMessage.length,
      date: data.messageShape.longestMessage.timestamp.slice(0, 10),
    },
    words: {
      him: wordCounts(data.vocabulary.uniqueWordsBySender[him], data.vocabulary.topWordsBySender[him]),
      her: wordCounts(data.vocabulary.uniqueWordsBySender[her], data.vocabulary.topWordsBySender[her]),
    },
  };
}

const LONG_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const SHORT_DATE = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "14 August 2025" */
export function longDate(date: string): string {
  return LONG_DATE.format(dayMs(date));
}

/** "Thu, 14 Aug 2025" */
export function shortDate(date: string): string {
  return SHORT_DATE.format(dayMs(date));
}

export function formatCount(n: number): string {
  return n.toLocaleString("en-IN");
}

/** 0 → "12 AM", 23 → "11 PM" */
export function hourLabel(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${hour < 12 ? "AM" : "PM"}`;
}
