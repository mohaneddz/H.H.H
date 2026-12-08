import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';

/** A numbered section of an interactive reflection tool. */
export function ToolStep({ number, title, hint, children }: { number: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className='space-y-4 p-5'>
      <div className='flex items-baseline gap-3'>
        <span className='font-heading text-3xl text-[var(--color-primary)]'>{number}</span>
        <div>
          <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{title}</h2>
          {hint ? <p className='text-sm text-[var(--color-muted)]'>{hint}</p> : null}
        </div>
      </div>
      {children}
    </Card>
  );
}
