import type { Metadata } from 'next';
import Link from '@/components/common/localeLink';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '@/components/common/appShell';
import { ToolRenderer } from '@/components/tools/toolRenderer';
import { routes } from '@/config/routes';
import { reflectionToolsData } from '@/data/reflectionTools';
import { Tx } from '@/i18n/translated';
import { pageMetadata } from '@/i18n/pageMetadata';

export function generateStaticParams() {
  return reflectionToolsData.map((tool) => ({ id: tool.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  const tool = reflectionToolsData.find((item) => item.id === id);
  return tool ? pageMetadata(lang, { path: routes.tool(id), title: tool.title, description: tool.description }) : {};
}

export default async function ReflectionToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = reflectionToolsData.find((item) => item.id === id);
  if (!tool) notFound();

  return (
    <AppShell className='space-y-5'>
      <Link href={routes.reflectionTools} className='inline-flex items-center gap-1 text-sm text-[var(--color-muted)] hover:text-[var(--color-text)]'>
        <ArrowLeft size={14} />
        <Tx>All tools</Tx>
      </Link>
      <section className='space-y-2'>
        <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'><Tx>{tool.title}</Tx></h1>
        <p className='max-w-2xl text-[var(--color-muted)]'>
          <Tx>{tool.description}</Tx>{' '}<Tx>Nothing you type leaves this device unless you save it — and even then it stays in this browser.</Tx></p>
      </section>
      <ToolRenderer tool={tool} />
    </AppShell>
  );
}
