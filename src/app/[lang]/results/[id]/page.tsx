import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { ResultPageClient } from '@/components/pages/resultPageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  return pageMetadata(lang, { path: routes.result(id), title: 'Result', index: false });
}

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AppShell className='space-y-5'>
      <ResultPageClient resultId={id} />
    </AppShell>
  );
}
