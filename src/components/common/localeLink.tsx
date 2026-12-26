'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { localizePath } from '@/i18n/localePath';
import { useLocale } from '@/i18n/useLocale';

/** `next/link` that keeps visitors on the French or Arabic address. */
export default function LocaleLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { locale } = useLocale();
  return <Link {...props} href={typeof href === 'string' ? localizePath(href, locale) : href} />;
}

export function useLocalePush() {
  const router = useRouter();
  const { locale } = useLocale();
  return (href: string) => router.push(localizePath(href, locale));
}
