import { Tx } from '@/i18n/translated';

export function ResultsIntro() {
  return (
    <section className='space-y-3'>
      <p className='text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-muted)]'><Tx>Reflection outcome</Tx></p>
      <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'>
        <Tx>Your</Tx>{' '}<span className='text-[var(--color-primary)]'><Tx>results</Tx></span>
      </h1>
      <p className='max-w-2xl text-[var(--color-muted)]'><Tx>A useful result should help you decide what to pay attention to next, not just label how you feel.</Tx></p>
    </section>
  );
}

