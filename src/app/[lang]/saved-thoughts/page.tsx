import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { SavedThoughtsPageClient } from '@/components/pages/savedThoughtsPageClient';
import { Tx } from '@/i18n/translated';

export const metadata: Metadata = { title: 'Saved thoughts' };

export default function SavedThoughtsPage() {
  return (
    <AppShell className='space-y-5'>
      <h1 className='font-heading text-5xl'><Tx>Saved Thoughts</Tx></h1>
      <p className='text-[var(--color-muted)]'><Tx>Private saved insights, notes, and AI interpretations.</Tx></p>
      <SavedThoughtsPageClient />
    </AppShell>
  );
}
