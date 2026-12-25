import type { Locale } from '@/i18n/messages';
import { dictionaries } from '@/i18n/strings';

export type TranslateValues = Record<string, string | number>;

/**
 * The English sentence is the key, so components stay readable and a missing entry falls back to English.
 * `dictionary.test.ts` fails when a string used in the app has no French or Arabic version.
 */
export function translate(locale: Locale, text: string, values?: TranslateValues) {
  const entry = locale === 'en' ? undefined : dictionaries[text];
  const template = entry ? entry[locale === 'fr' ? 0 : 1] : text;
  return values ? template.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match)) : template;
}

export type Translate = (text: string, values?: TranslateValues) => string;

/** The default for code that builds text outside the interface, such as tests. */
export const english: Translate = (text, values) => translate('en', text, values);
