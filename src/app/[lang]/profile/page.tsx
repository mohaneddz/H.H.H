import type { Metadata } from 'next';
import { ProfilePageClient } from '@/components/pages/profilePageClient';
import { routes } from '@/config/routes';
import { pageMetadata } from '@/i18n/pageMetadata';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  return pageMetadata((await params).lang, { path: routes.profile, title: 'Profile', index: false });
}

export default function Page() {
  return <ProfilePageClient />;
}
