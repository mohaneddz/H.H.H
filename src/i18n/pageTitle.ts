import { siteConfig } from '@/config/site';
import type { Translate } from '@/i18n/translate';

const suffix = ` | ${siteConfig.name}`;

/** Translates the page part of a browser tab title and leaves the product name alone. */
export function translateTitle(title: string, tx: Translate) {
  if (title.endsWith(suffix)) return `${tx(title.slice(0, -suffix.length))}${suffix}`;
  return tx(title);
}
