import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { ReportPageClient } from '@/components/pages/reportPageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.report, title: 'Summary report', index: false });
}

export default function ReportPage() {
  return (
    <AppShell>
      <ReportPageClient />
    </AppShell>
  );
}
