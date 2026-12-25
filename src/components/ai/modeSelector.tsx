'use client';

import { cn } from '@/utils/cn';
import type { AIInterpretationMode } from '@/types/result';
import { useLocale } from '@/i18n/useLocale';

export function ModeSelector({
  modes,
  active,
  onChange,
}: {
  modes: Array<{ id: AIInterpretationMode; title: string; description: string }>;
  active: AIInterpretationMode;
  onChange: (mode: AIInterpretationMode) => void;
}) {
  const { tx } = useLocale();
  return (
    <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
      {modes.map((mode) => (
        <button
          key={mode.id}
          type='button'
          aria-pressed={active === mode.id}
          onClick={() => onChange(mode.id)}
          className={cn(
            'rounded-2xl border p-4 text-start transition',
            active === mode.id
              ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
              : 'border-[var(--color-border)] bg-[var(--color-surface)]',
          )}
        >
          <p className='font-semibold text-[var(--color-text)]'>{tx(mode.title)}</p>
          <p className='mt-2 text-sm text-[var(--color-muted)]'>{tx(mode.description)}</p>
        </button>
      ))}
    </div>
  );
}

