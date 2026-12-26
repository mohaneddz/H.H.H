import { describe, expect, it } from 'vitest';
import { localizePath, splitLocalePath } from '@/i18n/localePath';

describe('localized addresses', () => {
  it('prefixes French and Arabic and leaves English plain', () => {
    expect(localizePath('/', 'ar')).toBe('/ar');
    expect(localizePath('/tests/phq-9', 'fr')).toBe('/fr/tests/phq-9');
    expect(localizePath('/fr/tests/phq-9', 'ar')).toBe('/ar/tests/phq-9');
    expect(localizePath('/ar', 'en')).toBe('/');
    expect(localizePath('/ai-interpreter?resultId=r1', 'fr')).toBe('/fr/ai-interpreter?resultId=r1');
  });

  it('leaves links that are not internal pages alone', () => {
    for (const href of ['https://findahelpline.com', 'tel:988', '//example.com', '#top']) expect(localizePath(href, 'fr')).toBe(href);
  });

  it('reads the language out of an address without mistaking page names for it', () => {
    expect(splitLocalePath('/fr/learn')).toEqual({ prefix: 'fr', path: '/learn' });
    expect(splitLocalePath('/en')).toEqual({ prefix: undefined, path: '/' });
    expect(splitLocalePath('/article')).toEqual({ path: '/article' });
  });
});
