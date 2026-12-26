'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { LocaleSync } from '@/components/common/localeSync';
import { LocalizedTitle } from '@/components/common/localizedTitle';
import { ServiceWorker } from '@/components/common/serviceWorker';
import { ThemeProvider } from '@/components/common/themeProvider';
import type { Locale } from '@/i18n/messages';
import { PageLocaleContext } from '@/i18n/useLocale';

export function AppProviders({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <PageLocaleContext.Provider value={locale}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>{children}</ThemeProvider>
        <ServiceWorker />
        <LocaleSync />
        <LocalizedTitle />
      </QueryClientProvider>
    </PageLocaleContext.Provider>
  );
}

