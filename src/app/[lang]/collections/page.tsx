import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { collectionsData } from '@/data/collections';
import { CollectionCard } from '@/components/common/collectionCard';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.collections, title: 'Collections', description: 'Guided paths built from tests and reflection tools.' });
}

export default function CollectionsPage() {
  return (
    <AppShell className='space-y-5'>
      <h1 className='font-heading text-5xl'><Tx>Collections</Tx></h1>
      <p className='text-[var(--color-muted)]'><Tx>Guided paths built from tests and reflection tools.</Tx></p>
      <div className='grid gap-4 md:grid-cols-2'>
        {collectionsData.map((collection) => (
          <CollectionCard key={collection.id} collection={collection} />
        ))}
      </div>
    </AppShell>
  );
}

