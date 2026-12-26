import { officialQuestionnaires } from '@/data/officialTranslations';
import { reflectionTestsData } from '@/data/reflectionTests';
import type { Locale } from '@/i18n/messages';
import type { Translate } from '@/i18n/translate';
import type { TestDefinition, TestQuestion } from '@/types/test';

const ownTests = new Set(reflectionTestsData.map((test) => test.id));

export interface LocalizedQuestions {
  questions: TestQuestion[];
  /** Language the question text is actually in, which may differ from the interface. */
  language: Locale;
  instructions?: string;
  credit?: string;
}

/**
 * Question wording for display. Scoring always uses the original definition, so only text changes here.
 * Tests written for this app go through the dictionary; published questionnaires use their published
 * wording or stay in English, never the app's own translation. Answer labels the publication does not
 * give (IPIP has no fixed scale) are the app's own, as they are in English.
 */
export function localizeQuestions(test: TestDefinition, locale: Locale, tx: Translate): LocalizedQuestions {
  if (ownTests.has(test.id)) {
    return {
      language: locale,
      questions: test.questions.map((question) => ({
        ...question,
        prompt: tx(question.prompt),
        helperText: question.helperText && tx(question.helperText),
        placeholder: question.placeholder && tx(question.placeholder),
        choices: question.choices?.map((choice) => ({ ...choice, label: tx(choice.label), helperText: choice.helperText && tx(choice.helperText) })),
      })),
    };
  }

  const official = officialQuestionnaires[test.id];
  if (!official) return { language: 'en', questions: test.questions };

  const wording = locale === 'en' ? undefined : official.translations[locale];
  if (!wording) {
    return { language: 'en', questions: test.questions, instructions: official.englishInstructions, credit: official.credit.en };
  }

  return {
    language: locale,
    instructions: wording.instructions,
    credit: official.credit[locale],
    questions: test.questions.map((question, index) => {
      const labels = wording.choicesByQuestion?.[index] ?? wording.choices;
      const ascending = [...(question.choices ?? [])].sort((a, b) => (a.score ?? 0) - (b.score ?? 0));
      return {
        ...question,
        prompt: wording.prompts[index],
        choices: question.choices?.map((choice) => ({ ...choice, label: labels ? labels[ascending.indexOf(choice)] : tx(choice.label) })),
      };
    }),
  };
}
