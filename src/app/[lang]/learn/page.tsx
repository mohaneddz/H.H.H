import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { learnData } from '@/data/learn';
import { LearnArticleCard } from '@/components/common/learnArticleCard';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.learn, title: 'Learn', description: 'Short educational articles linked to your reflection practice.' });
}

export default function LearnPage() {
  return (
    <AppShell className='space-y-5'>
      <h1 className='font-heading text-5xl'><Tx>Learn</Tx></h1>
      <p className='text-[var(--color-muted)]'><Tx>Short educational articles linked to your reflection practice.</Tx></p>
      <div className='grid gap-4 md:grid-cols-2'>
        {learnData.map((article) => (
          <LearnArticleCard key={article.id} article={article} />
        ))}
      </div>
    </AppShell>
  );
}

