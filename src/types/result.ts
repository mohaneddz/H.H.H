import type { Message } from '@/i18n/message';
import type { DomainScore, ScoreDirection, SeverityBand } from '@/types/test';

export interface PatternScore {
  label: string;
  value: number;
}

export interface CrisisSignal {
  level: 'urgent' | 'elevated';
  reason: string;
}

/** Older saved results may lack minScore/percent, so those stay optional when reading from storage. */
export type DomainResult = Omit<DomainScore, 'minScore' | 'percent'> & Partial<Pick<DomainScore, 'minScore' | 'percent'>>;

export interface TestResultSummary {
  id: string;
  userId: string;
  testId: string;
  testTitle: string;
  /** 0-100 position between the lowest and highest possible total. */
  score: number;
  rawScore?: number;
  minScore?: number;
  maxScore?: number;
  higherIs?: ScoreDirection;
  band?: SeverityBand;
  pattern: string;
  strengths: string[];
  growthAreas: string[];
  meaning: string;
  nonMeaning: string[];
  createdAt: string;
  /** Legacy field from results saved before 2026-10; it held invented numbers and is no longer written or shown. */
  keyPatterns?: PatternScore[];
  crisisSignal?: CrisisSignal;
  domains?: DomainResult[];
  /** Templates behind the English text above, used to show it in the reader's language. Absent on older results. */
  i18n?: { pattern: Message; meaning: Message[]; strengths: Message[]; growthAreas: Message[] };
  /** Results saved before 2026-12 have no timing. */
  timing?: TestTiming;
}

export interface QuestionTiming {
  questionId: string;
  /** Visible time from the previous first answer (or the start) to this question's first answer. */
  latencyMs: number;
  /** How many times the answer was changed after it was first given. */
  changes: number;
}

export interface TestTiming {
  /** Time the page was visible while the test was open, in milliseconds. */
  totalMs: number;
  questions: QuestionTiming[];
  /** Set when the test was finished from a saved draft, so time before the reload is missing. */
  resumedFromDraft?: boolean;
}

export type AIInterpretationMode =
  | 'gentle-explanation'
  | 'honest-mirror'
  | 'practical-advice'
  | 'ask-me-questions'
  | 'explain-simply'
  | 'journal-prompts';

export interface AIInterpretation {
  id: string;
  resultId: string;
  mode: AIInterpretationMode;
  response: string;
  createdAt: string;
}

export interface CheckInEntry {
  id: string;
  mood: number;
  stress: number;
  energy: number;
  sleep: number;
  focus: number;
  motivation: number;
  socialBattery: number;
  note?: string;
  createdAt: string;
}

