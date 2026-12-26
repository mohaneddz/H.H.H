import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { DashboardPageClient } from '@/components/pages/dashboardPageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.dashboard, title: 'Dashboard' });
}

export default function DashboardPage() {
  return (
    <AppShell className='space-y-5'>
      <DashboardPageClient />
    </AppShell>
  );
}
