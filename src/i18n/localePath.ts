import { locales, type Locale } from '@/i18n/messages';

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/**
 * English lives at the plain address; French and Arabic are prefixed so they can be shared and indexed.
 * `/en/...` only exists on the server, where plain addresses are rewritten to it.
 */
export function splitLocalePath(pathname: string): { prefix?: Locale; path: string } {
  const match = pathname.match(/^\/(en|fr|ar)(?=\/|$)/);
  if (!match) return { path: pathname };
  const path = pathname.slice(match[0].length) || '/';
  return { prefix: match[1] === 'en' ? undefined : (match[1] as Locale), path };
}

/** The same internal address in another language. External and relative links are returned unchanged. */
export function localizePath(href: string, locale: Locale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const end = href.search(/[?#]/);
  const [pathname, rest] = end < 0 ? [href, ''] : [href.slice(0, end), href.slice(end)];
  const { path } = splitLocalePath(pathname);
  if (locale === 'en') return `${path}${rest}`;
  return `/${locale}${path === '/' ? '' : path}${rest}`;
}
