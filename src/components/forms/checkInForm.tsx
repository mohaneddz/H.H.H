'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { checkInDimensions, type CheckInDimension } from '@/utils/checkIns';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

export type CheckInValues = Record<CheckInDimension, number> & { note: string };

const initialValues: CheckInValues = {
  mood: 5,
  stress: 5,
  energy: 5,
  sleep: 5,
  focus: 5,
  motivation: 5,
  socialBattery: 5,
  note: '',
};

export function CheckInForm({ onSubmit }: { onSubmit: (values: CheckInValues) => void }) {
  const { tx } = useLocale();
  const [values, setValues] = useState<CheckInValues>(initialValues);

  return (
    <Card className='space-y-5 p-5 sm:p-6'>
      <div className='space-y-1'>
        <h2 className='font-heading text-3xl text-[var(--color-text-strong)]'><Tx>How are you, right now?</Tx></h2>
        <p className='text-sm text-[var(--color-muted)]'><Tx>Seven quick sliders. Go with your first instinct.</Tx></p>
      </div>

      <div className='grid gap-x-8 gap-y-5 md:grid-cols-2'>
        {checkInDimensions.map((dimension) => (
          <div key={dimension.key} className='space-y-1.5'>
            <div className='flex items-baseline justify-between'>
              <label htmlFor={`check-in-${dimension.key}`} className='text-sm font-semibold text-[var(--color-text)]'>
                {tx(dimension.label)}
              </label>
              <span className='font-heading text-2xl tabular-nums text-[var(--color-text-strong)]'>{values[dimension.key]}</span>
            </div>
            <input
              id={`check-in-${dimension.key}`}
              type='range'
              min={1}
              max={10}
              value={values[dimension.key]}
              onChange={(event) => setValues((prev) => ({ ...prev, [dimension.key]: Number(event.target.value) }))}
              className='w-full'
              style={{ accentColor: dimension.color }}
              aria-valuetext={tx('{value} of 10', { value: values[dimension.key] })}
            />
            <div className='flex justify-between text-xs text-[var(--color-muted)]'>
              <span>{tx(dimension.low)}</span>
              <span>{tx(dimension.high)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className='space-y-2'>
        <label htmlFor='check-in-note' className='text-sm font-semibold text-[var(--color-text)]'><Tx>Anything behind those numbers?</Tx></label>
        <textarea
          id='check-in-note'
          value={values.note}
          maxLength={500}
          onChange={(event) => setValues((prev) => ({ ...prev, note: event.target.value }))}
          className='h-24 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm outline-none focus:border-[var(--color-primary)]'
          placeholder={tx('Optional — a sentence is plenty.')}
        />
      </div>

      <Button
        onClick={() => {
          onSubmit(values);
          setValues((prev) => ({ ...prev, note: '' }));
        }}
      >
        <Tx>Save check-in</Tx>
      </Button>
    </Card>
  );
}
