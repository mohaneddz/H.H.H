import { describe, expect, it } from 'vitest';
import { englishTitle, translateTitle } from '@/i18n/pageTitle';
import { translate } from '@/i18n/translate';

describe('tab titles', () => {
  it('recovers the English title from a translated page so another language starts from it', () => {
    const french = translateTitle('Test library | Happy Healthy Human', (text) => translate('fr', text));
    expect(french).not.toBe('Test library | Happy Healthy Human');
    expect(englishTitle(french)).toBe('Test library | Happy Healthy Human');
    expect(englishTitle('PHQ-9 | Happy Healthy Human')).toBe('PHQ-9 | Happy Healthy Human');
  });
});
