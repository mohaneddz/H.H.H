import { describe, expect, it } from 'vitest';
import type { CheckInEntry } from '@/types/result';
import { correlation, findCheckInLinks, moodCalendar } from '@/utils/wellbeing/insights';
import { breathingPatterns, phaseAt } from '@/utils/wellbeing/breathing';
import { mergeSafetyPlans, parseSafetyPlan } from '@/utils/storage/safetyPlan';
import { searchEntries } from '@/utils/search';

const entry = (day: number, patch: Partial<CheckInEntry> = {}): CheckInEntry => ({
  id: `c${day}`, mood: 5, stress: 5, energy: 5, sleep: 5, focus: 5, motivation: 5, socialBattery: 5,
  createdAt: new Date(2026, 11, day, 12).toISOString(), ...patch,
});

describe('check-in insights', () => {
  it('computes correlation and ignores flat series', () => {
    expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
    expect(correlation([1, 2, 3], [5, 5, 5])).toBe(0);
  });

  it('needs a week of entries, then reports the strongest links', () => {
    const entries = [1, 2, 3, 4, 5, 6, 7].map((d) => entry(d, { sleep: d, mood: d, stress: 8 - d }));
    expect(findCheckInLinks(entries.slice(0, 6))).toEqual([]);
    const links = findCheckInLinks(entries);
    expect(links).toHaveLength(3);
    expect(links.find((l) => l.first === 'mood' && l.second === 'stress')?.strength).toBeCloseTo(-1);
  });

  it('builds whole weeks ending today', () => {
    const days = moodCalendar([entry(25, { mood: 9 }), entry(25, { mood: 7 })], 2, new Date(2026, 11, 25, 20));
    expect(days[0].date.getDay()).toBe(0);
    expect(days.at(-1)).toMatchObject({ mood: 8 });
    expect(days).toHaveLength(13);
  });
});

describe('breathing', () => {
  it('walks through phases and wraps around', () => {
    const box = breathingPatterns[0];
    expect(phaseAt(box, 0)).toMatchObject({ kind: 'in', remaining: 4 });
    expect(phaseAt(box, 9)).toMatchObject({ kind: 'out', remaining: 3 });
    expect(phaseAt(box, 16)).toMatchObject({ kind: 'in', index: 0 });
  });
});

describe('safety plan', () => {
  it('survives bad input and merges without duplicates', () => {
    expect(parseSafetyPlan('nope').reasons).toEqual([]);
    const a = parseSafetyPlan({ reasons: ['family', 3, ' '] });
    expect(a.reasons).toEqual(['family']);
    expect(mergeSafetyPlans(a, parseSafetyPlan({ reasons: ['family', 'music'] })).reasons).toEqual(['family', 'music']);
  });
});

describe('search', () => {
  const entries = [
    { href: '/a', title: 'Décision helper', kind: 'Tool' },
    { href: '/b', title: 'PHQ-9', kind: 'Test', keywords: 'depression mood' },
  ];

  it('ignores accents and matches keywords', () => {
    expect(searchEntries(entries, 'decision')[0].href).toBe('/a');
    expect(searchEntries(entries, 'depress')[0].href).toBe('/b');
    expect(searchEntries(entries, 'zzz')).toEqual([]);
  });
});
