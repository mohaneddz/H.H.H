import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/common/appShell';
import { TestRunnerPage } from '@/components/pages/testRunnerPage';
import { testsData } from '@/data/tests';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

function findRunnableTest(slug: string) {
  return testsData.find((item) => item.slug === slug && item.status !== 'pending' && item.questions.length > 0);
}

export function generateStaticParams() {
  return testsData.filter((item) => item.status !== 'pending').map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const test = findRunnableTest(slug);
  return test ? pageMetadata(lang, { path: routes.test(slug), title: test.title, description: test.description }) : {};
}

export default async function SingleTestPage({ params }: { params: Promise<{ slug: string }> }) {
  const test = findRunnableTest((await params).slug);
  if (!test) notFound();

  return (
    <AppShell backgroundMode='none'>
      <TestRunnerPage test={test} />
    </AppShell>
  );
}
