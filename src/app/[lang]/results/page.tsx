import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { ResultsHistoryPageClient } from '@/components/pages/resultsHistoryPageClient';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.results, title: 'Your results', index: false });
}

export default function ResultsPage() {
  return (
    <AppShell className='space-y-5'>
      <section className='space-y-2'>
        <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'><Tx>Your results</Tx></h1>
        <p className='max-w-2xl text-[var(--color-muted)]'><Tx>Every test you have finished on this device, grouped by test, newest first.</Tx></p>
      </section>
      <ResultsHistoryPageClient />
    </AppShell>
  );
}
