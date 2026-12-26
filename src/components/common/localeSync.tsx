'use client';

import { usePathname } from 'next/navigation';
import { useContext, useEffect } from 'react';
import { splitLocalePath } from '@/i18n/localePath';
import {
  announceLocale,
  applyLocaleToDocument,
  PageLocaleContext,
  readLocale,
  readStoredLocale,
  replaceAddress,
  storeLocale,
  useLocale,
} from '@/i18n/useLocale';

/** Keeps the address, the stored choice and the document's language and direction in step. */
export function LocaleSync() {
  const pathname = usePathname();
  const pageLocale = useContext(PageLocaleContext);
  const { locale } = useLocale();

  useEffect(() => {
    const { prefix } = splitLocalePath(window.location.pathname);
    const stored = readStoredLocale();
    // Arriving on a French or Arabic address picks that language for someone who has not chosen one.
    // Someone who chose one gets the matching address, so the link they share previews in it.
    if (prefix && !stored) storeLocale(prefix);
    else if (!prefix && stored) replaceAddress(stored);
    announceLocale();
  }, [pathname]);

  // Read from the browser rather than the hook, which still holds the server's language while hydrating.
  useEffect(() => applyLocaleToDocument(readLocale(pageLocale)), [locale, pageLocale]);

  return null;
}
