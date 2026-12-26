'use client';

import Link from '@/components/common/localeLink';
import Image from 'next/image';
import { cn } from '@/utils/cn';
import { useLocale } from '@/i18n/useLocale';

export function Logo({ compact = false }: { compact?: boolean }) {
  const { tx } = useLocale();
  return (
    <Link href='/' className='inline-flex items-center gap-2'>
      <Image
        src='/images/brand/happy-healthy-human-logo.png'
        alt={tx('Happy Healthy Human logo')}
        width={28}
        height={28}
        className='brand-logo h-7 w-7 rounded-sm object-contain'
        priority
      />
      <span className={cn('whitespace-nowrap font-heading text-2xl leading-none max-sm:hidden lg:max-xl:hidden text-[var(--color-text-strong)]', compact && 'text-xl')}>
        Happy Healthy Human
      </span>
    </Link>
  );
}

