'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { ToolStep } from '@/components/tools/toolStep';
import { useLocale } from '@/i18n/useLocale';

export function GoodThingsTool() {
  const { tx } = useLocale();
  const [items, setItems] = useState(() => [0, 1, 2].map(() => ({ what: '', why: '' })));

  const update = (index: number, patch: Partial<{ what: string; why: string }>) =>
    setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const summary = items
    .filter((item) => item.what.trim())
    .map((item, index) => `${index + 1}. ${item.what.trim()}${item.why.trim() ? ` — ${item.why.trim()}` : ''}`)
    .join('\n');

  return (
    <div className='space-y-4'>
      {items.map((item, index) => (
        <ToolStep key={index} number={index + 1} title={tx('Something that went well')}>
          <Input value={item.what} maxLength={160} aria-label={tx('What went well?')} placeholder={tx('What went well?')} onChange={(event) => update(index, { what: event.target.value })} />
          <Input value={item.why} maxLength={160} aria-label={tx('Why did it happen?')} placeholder={tx('Why did it happen?')} onChange={(event) => update(index, { why: event.target.value })} />
        </ToolStep>
      ))}
      <SaveToThoughtsButton toolId='three-good-things' title={tx('Three good things')} content={summary} tags={['gratitude']} disabled={!summary} />
    </div>
  );
}
