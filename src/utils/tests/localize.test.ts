import { describe, expect, it } from 'vitest';
import { officialQuestionnaires } from '@/data/officialTranslations';
import { testsData } from '@/data/tests';
import { translate } from '@/i18n/translate';
import { localizeQuestions } from '@/utils/tests/localize';

const find = (id: string) => testsData.find((test) => test.id === id)!;
const ar = (text: string) => translate('ar', text);

describe('official questionnaire wording', () => {
  it('covers every question and answer of the test it replaces', () => {
    for (const [id, official] of Object.entries(officialQuestionnaires)) {
      const test = find(id);
      expect(test, id).toBeDefined();
      for (const wording of Object.values(official.translations)) {
        expect(wording.prompts, id).toHaveLength(test.questions.length);
        for (const question of test.questions) expect(wording.choices, id).toHaveLength(question.choices!.length);
      }
    }
  });

  it('matches labels to scores even when the test lists the highest answer first', () => {
    const who5 = localizeQuestions(find('who-5'), 'fr', (text) => translate('fr', text));
    expect(who5.questions[0].choices![0]).toMatchObject({ value: 'all', label: 'Tout le temps' });
    expect(who5.questions[0].choices!.at(-1)).toMatchObject({ value: 'none', label: 'Jamais' });
    const phq = localizeQuestions(find('phq-2'), 'ar', ar);
    expect(phq.questions[0].choices!.map((choice) => choice.label)[0]).toBe('أبداً');
    expect(phq.language).toBe('ar');
  });

  it('never applies the app dictionary to a published questionnaire', () => {
    const rosenberg = find('rosenberg-self-esteem');
    expect(localizeQuestions(rosenberg, 'ar', ar)).toEqual({ language: 'en', questions: rosenberg.questions });
    expect(localizeQuestions(find('who-5'), 'ar', ar).language).toBe('en');
  });
});
