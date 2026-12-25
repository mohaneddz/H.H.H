import type { TranslateValues } from '@/i18n/translate';

/** A sentence kept as template plus values, so text generated now can be shown in another language later. */
export interface Message {
  text: string;
  values?: TranslateValues;
}

export const msg = (text: string, values?: TranslateValues): Message => ({ text, values });

export const formatEnglish = ({ text, values }: Message) =>
  values ? text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match)) : text;

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Translates the template and every word-like value in it (labels, categories). */
export function renderMessage(tx: (text: string, values?: TranslateValues) => string, { text, values }: Message) {
  if (!values) return tx(text);
  const translated = Object.fromEntries(
    Object.entries(values).map(([name, value]) => {
      if (typeof value !== 'string') return [name, value];
      const direct = tx(value);
      if (direct !== value) return [name, direct];
      // Sentences sometimes embed a label in lower case.
      const viaLabel = tx(capitalise(value));
      return [name, viaLabel === capitalise(value) ? value : viaLabel.toLowerCase()];
    }),
  );
  return tx(text, translated);
}
