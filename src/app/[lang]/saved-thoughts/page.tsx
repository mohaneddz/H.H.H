import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { SavedThoughtsPageClient } from '@/components/pages/savedThoughtsPageClient';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.savedThoughts, title: 'Saved thoughts' });
}

export default function SavedThoughtsPage() {
  return (
    <AppShell className='space-y-5'>
      <h1 className='font-heading text-5xl'><Tx>Saved Thoughts</Tx></h1>
      <p className='text-[var(--color-muted)]'><Tx>Private saved insights, notes, and AI interpretations.</Tx></p>
      <SavedThoughtsPageClient />
    </AppShell>
  );
}
