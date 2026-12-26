import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { HomeHero } from '@/sections/home/hero';
import { FeaturedTests } from '@/sections/home/featuredTests';
import { HowItWorks } from '@/sections/home/howItWorks';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.home });
}

export default function HomePage() {
  return (
    <AppShell className='space-y-8'>
      <HomeHero />
      <FeaturedTests />
      <HowItWorks />
    </AppShell>
  );
}

