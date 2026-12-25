import { Tx } from '@/i18n/translated';

export function DashboardIntro() {
  return (
    <section className='space-y-2'>
      <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'><Tx>Insight Dashboard</Tx></h1>
      <p className='text-[var(--color-muted)]'><Tx>Track your patterns over time and keep your reflections in one place.</Tx></p>
    </section>
  );
}

