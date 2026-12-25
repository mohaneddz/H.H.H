import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { ReportPageClient } from '@/components/pages/reportPageClient';

export const metadata: Metadata = { title: 'Summary report', robots: { index: false } };

export default function ReportPage() {
  return (
    <AppShell>
      <ReportPageClient />
    </AppShell>
  );
}
