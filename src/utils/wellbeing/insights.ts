import type { CheckInEntry } from '@/types/result';
import { checkInDimensions, type CheckInDimension } from '@/utils/checkIns';

export const minimumEntriesForInsights = 7;
/** Below this strength a link is too easy to get by chance to be worth showing. */
const minimumStrength = 0.5;

export interface CheckInLink {
  first: CheckInDimension;
  second: CheckInDimension;
  /** Pearson correlation, -1 to 1. */
  strength: number;
}

export function correlation(xs: number[], ys: number[]) {
  const n = xs.length;
  if (n < 2) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let cov = 0;
  let varX = 0;
  let varY = 0;
  for (let i = 0; i < n; i += 1) {
    cov += (xs[i] - meanX) * (ys[i] - meanY);
    varX += (xs[i] - meanX) ** 2;
    varY += (ys[i] - meanY) ** 2;
  }
  return varX && varY ? cov / Math.sqrt(varX * varY) : 0;
}

/** The strongest pairs of check-in dimensions that moved together (or against each other). */
export function findCheckInLinks(entries: CheckInEntry[], limit = 3): CheckInLink[] {
  if (entries.length < minimumEntriesForInsights) return [];

  const links: CheckInLink[] = [];
  checkInDimensions.forEach((first, index) => {
    for (const second of checkInDimensions.slice(index + 1)) {
      const strength = correlation(entries.map((e) => e[first.key]), entries.map((e) => e[second.key]));
      if (Math.abs(strength) >= minimumStrength) links.push({ first: first.key, second: second.key, strength });
    }
  });

  return links.sort((a, b) => Math.abs(b.strength) - Math.abs(a.strength)).slice(0, limit);
}

export interface CalendarDay {
  key: string;
  date: Date;
  /** Average mood that day, or null when nothing was logged. */
  mood: number | null;
}

/** Whole weeks ending with the current one, oldest first, each starting on Sunday. */
export function moodCalendar(entries: CheckInEntry[], weeks = 12, now = new Date()): CalendarDay[] {
  const byDay = new Map<string, number[]>();
  for (const entry of entries) {
    const key = new Date(entry.createdAt).toDateString();
    byDay.set(key, [...(byDay.get(key) ?? []), entry.mood]);
  }

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  cursor.setDate(cursor.getDate() - cursor.getDay() - (weeks - 1) * 7);

  const days: CalendarDay[] = [];
  while (days.length < weeks * 7 && cursor <= now) {
    const key = cursor.toDateString();
    const moods = byDay.get(key);
    days.push({ key, date: new Date(cursor), mood: moods ? moods.reduce((a, b) => a + b, 0) / moods.length : null });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}
