import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { isLocale, localizePath } from '@/i18n/localePath';
import { locales, type Locale } from '@/i18n/messages';
import { translate } from '@/i18n/translate';

const shareImage = '/images/hero/home-hero.jpg';
const openGraphLocales: Record<Locale, string> = { en: 'en_US', fr: 'fr_FR', ar: 'ar_AR' };

const toLocale = (lang: string): Locale => (isLocale(lang) ? lang : 'en');

/** What search results and link previews show, in the language of the address. */
export function shareMetadata(lang: string, title: string, description: string, path?: string): Metadata {
  const locale = toLocale(lang);
  const shown = { title: translate(locale, title), description: translate(locale, description) };

  return {
    description: shown.description,
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      locale: openGraphLocales[locale],
      url: path && localizePath(path, locale),
      images: [shareImage],
      ...shown,
    },
    twitter: { card: 'summary_large_image', images: [shareImage], ...shown },
  };
}

interface Page {
  path: string;
  title?: string;
  description?: string;
  /** False for pages that only make sense on the visitor's own device. */
  index?: boolean;
}

export function pageMetadata(lang: string, { path, title, description = siteConfig.description, index = true }: Page): Metadata {
  const locale = toLocale(lang);
  const shownTitle = translate(locale, title ?? siteConfig.title);
  const languages = Object.fromEntries(locales.map((option) => [option, localizePath(path, option)]));

  return {
    ...shareMetadata(lang, title ?? siteConfig.title, description, path),
    title: title ? shownTitle : { absolute: shownTitle },
    alternates: { canonical: localizePath(path, locale), languages: { ...languages, 'x-default': path } },
    ...(index ? {} : { robots: { index: false } }),
  };
}
