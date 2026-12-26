'use client';

import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import { localizePath, splitLocalePath } from '@/i18n/localePath';
import { locales, messages, rtlLocales, type Locale, type MessageKey } from '@/i18n/messages';
import { translate, type TranslateValues } from '@/i18n/translate';

export const LOCALE_STORAGE_KEY = 'happy-healthy-human.locale';
const LOCALE_EVENT = 'happy-healthy-human:locale';

/** The language the server rendered the page in. */
export const PageLocaleContext = createContext<Locale>('en');

export function readStoredLocale(): Locale | undefined {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return locales.includes(stored as Locale) ? (stored as Locale) : undefined;
  } catch {
    return undefined;
  }
}

export function storeLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private windows can refuse storage; the address still carries the language.
  }
}

/** A /fr or /ar address wins, so a shared link reads as sent; then the visitor's choice. */
export function readLocale(pageLocale: Locale): Locale {
  return splitLocalePath(window.location.pathname).prefix ?? readStoredLocale() ?? pageLocale;
}

/** Moves the address bar to the same page in another language without loading it again. */
export function replaceAddress(locale: Locale) {
  const { pathname, search, hash } = window.location;
  const target = localizePath(pathname, locale);
  if (target !== pathname) window.history.replaceState(null, '', `${target}${search}${hash}`);
}

export function announceLocale() {
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener(LOCALE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(LOCALE_EVENT, onChange);
  };
}

export function applyLocaleToDocument(locale: Locale) {
  document.documentElement.lang = locale;
  document.documentElement.dir = rtlLocales.has(locale) ? 'rtl' : 'ltr';
}

export function useLocale() {
  const pageLocale = useContext(PageLocaleContext);
  const locale = useSyncExternalStore(subscribe, () => readLocale(pageLocale), () => pageLocale);

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next);
    replaceAddress(next);
    applyLocaleToDocument(next);
    announceLocale();
  }, []);

  const t = useCallback((key: MessageKey) => messages[locale][key], [locale]);

  const tx = useCallback((text: string, values?: TranslateValues) => translate(locale, text, values), [locale]);

  return { locale, setLocale, t, tx };
}
