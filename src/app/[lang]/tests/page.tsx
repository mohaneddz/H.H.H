import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { TestsLibraryPage } from '@/components/pages/testsLibraryPage';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.tests, title: 'Test library' });
}

export default function TestsPage() {
  return (
    <AppShell className='max-w-[92rem]'>
      <TestsLibraryPage />
    </AppShell>
  );
}

