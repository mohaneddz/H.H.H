import { siteConfig } from '@/config/site';
import { dictionaries } from '@/i18n/strings';
import type { Translate } from '@/i18n/translate';

const suffix = ` | ${siteConfig.name}`;

const sources = new Map(Object.entries(dictionaries).flatMap(([source, translations]) => translations.map((text) => [text, source] as const)));

/** French and Arabic pages arrive with translated titles; this recovers the English one to translate from. */
export function englishTitle(title: string) {
  if (!title.endsWith(suffix)) return sources.get(title) ?? title;
  const page = title.slice(0, -suffix.length);
  return `${sources.get(page) ?? page}${suffix}`;
}

/** Translates the page part of a browser tab title and leaves the product name alone. */
export function translateTitle(title: string, tx: Translate) {
  if (title.endsWith(suffix)) return `${tx(title.slice(0, -suffix.length))}${suffix}`;
  return tx(title);
}
