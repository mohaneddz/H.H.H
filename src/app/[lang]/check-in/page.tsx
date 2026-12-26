import type { Metadata } from 'next';
import { CheckInPageClient } from '@/components/pages/checkInPageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.checkIn, title: 'Check-in' });
}

export default function Page() {
  return <CheckInPageClient />;
}
