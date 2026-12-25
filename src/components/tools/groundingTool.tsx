'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { ToolStep } from '@/components/tools/toolStep';
import { useLocale } from '@/i18n/useLocale';

const senses = [
  { title: 'Five things you can see', count: 5 },
  { title: 'Four things you can feel', count: 4 },
  { title: 'Three things you can hear', count: 3 },
  { title: 'Two things you can smell', count: 2 },
  { title: 'One thing you can taste', count: 1 },
];

export function GroundingTool() {
  const { tx } = useLocale();
  const [answers, setAnswers] = useState(() => senses.map((sense) => Array<string>(sense.count).fill('')));
  const [open, setOpen] = useState(0);

  const summary = senses
    .map((sense, index) => ({ sense, filled: answers[index].map((value) => value.trim()).filter(Boolean) }))
    .filter((item) => item.filled.length)
    .map((item) => `${tx(item.sense.title)}: ${item.filled.join(', ')}`)
    .join('\n');

  return (
    <div className='space-y-4'>
      {senses.slice(0, open + 1).map((sense, index) => (
        <ToolStep key={sense.title} number={sense.count} title={tx(sense.title)} hint={index === 0 ? tx('Look around and name them. Short words are fine.') : undefined}>
          <div className='grid gap-2 sm:grid-cols-2'>
            {answers[index].map((value, slot) => (
              <Input
                key={slot}
                value={value}
                maxLength={80}
                aria-label={`${tx(sense.title)} ${slot + 1}`}
                onChange={(event) =>
                  setAnswers((current) => current.map((row, i) => (i === index ? row.map((item, j) => (j === slot ? event.target.value : item)) : row)))
                }
              />
            ))}
          </div>
          {index === open && open < senses.length - 1 ? (
            <Button variant='secondary' onClick={() => setOpen(open + 1)}>{tx('Next sense')}</Button>
          ) : null}
        </ToolStep>
      ))}

      {open === senses.length - 1 ? <p className='text-sm text-[var(--color-muted)]'>{tx('Notice your breathing and the ground under you. You are here, now.')}</p> : null}
      <SaveToThoughtsButton toolId='grounding' title={tx('Grounding 5-4-3-2-1')} content={summary} tags={['grounding']} disabled={!summary} />
    </div>
  );
}
