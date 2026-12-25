'use client';

import { useEffect } from 'react';
import { translateTitle } from '@/i18n/pageTitle';
import { useLocale } from '@/i18n/useLocale';

/** The server renders English titles; this keeps the tab in the chosen language as Next replaces them. */
export function LocalizedTitle() {
  const { tx } = useLocale();

  useEffect(() => {
    let english = '';
    let shown = '';
    const apply = () => {
      // Anything we did not write ourselves is a new English title from Next.
      if (document.title !== shown) english = document.title;
      shown = translateTitle(english, tx);
      if (document.title !== shown) document.title = shown;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      // Hand the English title back so the next language starts from the source.
      if (english) document.title = english;
    };
  }, [tx]);

  return null;
}
