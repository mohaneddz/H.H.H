import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { AboutIntro } from '@/sections/about/intro';
import { Card } from '@/components/ui/card';
import { Tx } from '@/i18n/translated';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.about, title: 'About', description: 'Happy Healthy Human is built for self-awareness, not self-labeling. It gives you quiet structure to reflect, notice patterns, and choose intentional next steps.' });
}

export default function AboutPage() {
  return (
    <AppShell className='space-y-5'>
      <AboutIntro />
      <Card>
        <h2 className='font-heading text-3xl'><Tx>Why the name Happy Healthy Human</Tx></h2>
        <p className='mt-2 text-sm text-[var(--color-muted)]'><Tx>The name points toward growth, balance, and self-respect. The goal is reflection that helps you become a happier, healthier human without reducing you to a label.</Tx></p>
      </Card>
      <Card>
        <h2 className='font-heading text-3xl'><Tx>How to use tests and AI</Tx></h2>
        <p className='mt-2 text-sm text-[var(--color-muted)]'><Tx>Use results as prompts for journaling and better choices. If something feels heavy, involve trusted people and professional support.</Tx></p>
      </Card>
    </AppShell>
  );
}

