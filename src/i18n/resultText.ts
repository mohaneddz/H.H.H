import { renderMessage } from '@/i18n/message';
import type { TranslateValues } from '@/i18n/translate';
import type { TestResultSummary } from '@/types/result';

/** A result's headline, explanation and lists in the reader's language; older results fall back to their stored text. */
export function resultText(tx: (text: string, values?: TranslateValues) => string, result: TestResultSummary) {
  const parts = result.i18n;
  return {
    title: tx(result.testTitle),
    pattern: parts ? renderMessage(tx, parts.pattern) : tx(result.pattern),
    meaning: parts ? parts.meaning.map((part) => renderMessage(tx, part)).join(' ') : tx(result.meaning),
    strengths: parts ? parts.strengths.map((part) => renderMessage(tx, part)) : result.strengths.map((item) => tx(item)),
    growthAreas: parts ? parts.growthAreas.map((part) => renderMessage(tx, part)) : result.growthAreas.map((item) => tx(item)),
    nonMeaning: result.nonMeaning.map((item) => tx(item)),
  };
}
