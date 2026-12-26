'use client';

import Link from '@/components/common/localeLink';
import { usePathname } from 'next/navigation';
import { BookOpen, Home, ListChecks, Sparkles, UserRound, type LucideIcon } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { splitLocalePath } from '@/i18n/localePath';
import { cn } from '@/utils/cn';
import { useLocale } from '@/i18n/useLocale';

const icons: Record<string, LucideIcon> = {
  home: Home,
  tests: ListChecks,
  checkIn: Sparkles,
  learn: BookOpen,
  profile: UserRound,
};

export function MobileNav() {
  const { path: pathname } = splitLocalePath(usePathname());
  const { t } = useLocale();

  return (
    <nav className='fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)] bg-[var(--color-background)] lg:hidden'>
      <div className='mx-auto grid max-w-xl grid-cols-5'>
        {siteConfig.mobileLinks.map((item) => {
          const Icon = icons[item.icon];
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-2 py-2 text-[11px] text-[var(--color-muted)]',
                active && 'text-[var(--color-primary)]',
              )}
            >
              <Icon size={15} />
              <span>{t(item.labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

