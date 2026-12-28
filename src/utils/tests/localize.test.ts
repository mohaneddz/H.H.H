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
        for (const [index, question] of test.questions.entries()) {
          const labels = wording.choicesByQuestion?.[index] ?? wording.choices;
          if (labels) expect(labels, `${id} ${question.id}`).toHaveLength(question.choices!.length);
        }
      }
    }
  });

  it('gives each AUDIT question its own published answers', () => {
    const audit = localizeQuestions(find('audit'), 'fr', (text) => translate('fr', text));
    expect(audit.questions[1].choices![0].label).toBe('un ou deux');
    expect(audit.questions[8].choices!.map((choice) => choice.label)).toEqual(['non', 'oui mais pas dans l’année passée', 'oui au cours de l’année dernière']);
    const short = localizeQuestions(find('audit-c'), 'ar', ar);
    expect(short.questions).toHaveLength(3);
    expect(short.questions[2].choices!.at(-1)).toMatchObject({ value: 'daily', label: 'يومياً أو تقريباً يومياً' });
    expect(short.instructions).toBeUndefined();
  });

  it('keeps Kessler wording to the languages it was published in', () => {
    const french = (text: string) => translate('fr', text);
    expect(localizeQuestions(find('k10'), 'fr', french).language).toBe('en');
    const k6 = localizeQuestions(find('k6'), 'fr', french);
    expect(k6.questions[0].choices![0]).toMatchObject({ value: 'all', label: 'Tout le temps' });
    const k10 = localizeQuestions(find('k10'), 'ar', ar);
    expect(k10.questions.at(-1)!.prompt).toBe('…لا قيمة لك؟');
    expect(k10.questions[0].choices!.at(-1)).toMatchObject({ value: 'none', label: 'أبداً' });
  });

  it('uses the app answer scale where the publication has none', () => {
    const neo = localizeQuestions(find('ipip-neo-120'), 'fr', (text) => translate('fr', text));
    expect(neo.language).toBe('fr');
    expect(neo.questions[0].prompt).toBe("Je m'inquiète à propos de choses.");
    expect(neo.questions[0].choices![0].label).toBe('Pas du tout d’accord');
    expect(neo.questions.at(-1)!.prompt).toBe("J'agis sans réfléchir");
    expect(localizeQuestions(find('ipip-neo-120'), 'ar', ar).language).toBe('en');
  });

  it('matches labels to scores even when the test lists the highest answer first', () => {
    const who5 = localizeQuestions(find('who-5'), 'fr', (text) => translate('fr', text));
    expect(who5.questions[0].choices![0]).toMatchObject({ value: 'all', label: 'Tout le temps' });
    expect(who5.questions[0].choices!.at(-1)).toMatchObject({ value: 'none', label: 'Jamais' });
    const phq = localizeQuestions(find('phq-2'), 'ar', ar);
    expect(phq.questions[0].choices!.map((choice) => choice.label)[0]).toBe('أبداً');
    expect(phq.language).toBe('ar');
  });

  it('shows the published Arabic WHO-5 right to left without changing its scores', () => {
    const who5 = localizeQuestions(find('who-5'), 'ar', ar);
    expect(who5.language).toBe('ar');
    expect(who5.instructions).toBe('في الأسبوعين الماضيين');
    expect(who5.questions).toHaveLength(5);
    expect(who5.questions[0].choices!.map((choice) => [choice.label, choice.score])).toEqual([
      ['دائما', 5],
      ['أكثر الأحيان', 4],
      ['أكثر بقليل من نصف الوقت', 3],
      ['أقل بقليل من نصف الوقت', 2],
      ['قليل من الوقت (نادرا)', 1],
      ['بتاتا', 0],
    ]);
  });

  it.each([
    ['fr', 'Jamais', 'Très souvent'],
    ['ar', 'ابدا', 'كثيرا جدا'],
  ] as const)('keeps the published ASRS scoring and shading in %s', (locale, first, last) => {
    const source = find('asrs-6');
    const asrs = localizeQuestions(source, locale, (text) => translate(locale, text));
    expect(asrs.language).toBe(locale);
    expect(asrs.questions).toHaveLength(6);
    expect(asrs.questions[0].choices![0].label).toBe(first);
    expect(asrs.questions[0].choices!.at(-1)!.label).toBe(last);
    // Items 1 to 3 count from "sometimes", items 4 to 6 from "often", and exactly those answers are shaded.
    asrs.questions.forEach((question, index) => {
      const counted = index < 3 ? [0, 0, 1, 1, 1] : [0, 0, 0, 1, 1];
      expect(question.choices!.map((choice) => choice.score)).toEqual(counted);
      expect(question.choices!.map((choice) => Number(choice.shaded))).toEqual(counted);
    });
  });

  it('never applies the app dictionary to a published questionnaire', () => {
    const rosenberg = find('rosenberg-self-esteem');
    expect(localizeQuestions(rosenberg, 'ar', ar)).toEqual({ language: 'en', questions: rosenberg.questions });
  });
});
