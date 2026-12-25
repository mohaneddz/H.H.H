'use client';

import { useLocale } from '@/i18n/useLocale';
import type { MessageKey } from '@/i18n/messages';
import type { TranslateValues } from '@/i18n/translate';

/** Translates an English sentence inside a server component. */
export function Tx({ children, values }: { children: string; values?: TranslateValues }) {
  const { tx } = useLocale();
  return <>{tx(children, values)}</>;
}

/** Lets server components render a translated string without becoming client components. */
export function T({ k }: { k: MessageKey }) {
  const { t } = useLocale();
  return <>{t(k)}</>;
}
