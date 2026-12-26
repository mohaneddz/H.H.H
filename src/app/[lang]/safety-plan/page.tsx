import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { SafetyPlanPageClient } from '@/components/safety/safetyPlanPageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.safetyPlan, title: 'Safety plan', description: 'Write a private crisis safety plan that stays on your device and can be printed.' });
}

export default function SafetyPlanPage() {
  return (
    <AppShell>
      <SafetyPlanPageClient />
    </AppShell>
  );
}
