import type { Metadata } from 'next';
import { AppShell } from '@/components/common/appShell';
import { SafetyPlanPageClient } from '@/components/safety/safetyPlanPageClient';

export const metadata: Metadata = {
  title: 'Safety plan',
  description: 'Write a private crisis safety plan that stays on your device and can be printed.',
};

export default function SafetyPlanPage() {
  return (
    <AppShell>
      <SafetyPlanPageClient />
    </AppShell>
  );
}
