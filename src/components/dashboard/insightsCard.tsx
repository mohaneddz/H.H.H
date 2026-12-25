'use client';

import { Card } from '@/components/ui/card';
import { useLocale } from '@/i18n/useLocale';
import { dateLocale } from '@/utils/formatting';
import type { CheckInEntry } from '@/types/result';
import { checkInDimensions, type CheckInDimension } from '@/utils/checkIns';
import { findCheckInLinks, minimumEntriesForInsights, moodCalendar } from '@/utils/wellbeing/insights';

const labelFor = (key: CheckInDimension) => checkInDimensions.find((item) => item.key === key)!.label;

export function CheckInLinksCard({ entries }: { entries: CheckInEntry[] }) {
  const { tx } = useLocale();
  const links = findCheckInLinks(entries);

  return (
    <Card className='space-y-3 p-5'>
      <p className='text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>{tx('What moves together')}</p>
      {links.length ? (
        <ul className='space-y-2'>
          {links.map((link) => (
            <li key={`${link.first}-${link.second}`} className='text-sm text-[var(--color-text)]'>
              {tx(link.strength > 0 ? 'When {first} is higher, {second} tends to be higher too.' : 'When {first} is higher, {second} tends to be lower.', {
                first: tx(labelFor(link.first)),
                second: tx(labelFor(link.second)),
              })}
            </li>
          ))}
        </ul>
      ) : (
        <p className='text-sm text-[var(--color-muted)]'>
          {entries.length < minimumEntriesForInsights
            ? tx('Links between your sliders appear after {count} check-ins.', { count: minimumEntriesForInsights })
            : tx('No clear links yet between your sliders.')}
        </p>
      )}
      <p className='text-xs text-[var(--color-muted)]'>{tx('A pattern in your own entries, not proof that one causes the other.')}</p>
    </Card>
  );
}

export function MoodCalendarCard({ entries }: { entries: CheckInEntry[] }) {
  const { tx } = useLocale();
  const days = moodCalendar(entries);

  return (
    <Card className='space-y-3 p-5'>
      <p className='text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>{tx('Mood over the last 12 weeks')}</p>
      <div className='grid w-fit max-w-full grid-flow-col grid-rows-7 gap-1 overflow-x-auto'>
        {days.map((day) => {
          const label = `${day.date.toLocaleDateString(dateLocale())}: ${day.mood == null ? tx('No check-in') : `${tx('Mood')} ${Math.round(day.mood * 10) / 10}/10`}`;
          return (
            <span
              key={day.key}
              role='img'
              aria-label={label}
              title={label}
              className='h-3.5 w-3.5 rounded-[4px] bg-[var(--color-surface-soft)]'
              style={day.mood == null ? undefined : { backgroundColor: 'var(--color-primary)', opacity: 0.2 + (day.mood / 10) * 0.8 }}
            />
          );
        })}
      </div>
      <p className='text-xs text-[var(--color-muted)]'>{tx('Darker squares are brighter days.')}</p>
    </Card>
  );
}
