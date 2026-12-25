'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { LocalizedTitle } from '@/components/common/localizedTitle';
import { ServiceWorker } from '@/components/common/serviceWorker';
import { ThemeProvider } from '@/components/common/themeProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>{children}</ThemeProvider>
      <ServiceWorker />
      <LocalizedTitle />
    </QueryClientProvider>
  );
}

