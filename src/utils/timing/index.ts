import type { QuestionTiming, TestTiming } from '@/types/result';

/**
 * Survey-quality research (Huang et al., 2012) treats under about 2 seconds per item as too fast
 * to have read the question, so an average below this marks a result as possibly rushed.
 */
export const rushedMsPerItem = 2000;

/**
 * Times answers using only the time the page was visible. Each question records how long it took
 * to be answered for the first time, counted from the previous first answer, and how often it was changed after.
 */
export function createAnswerClock(now: () => number = () => performance.now()) {
  let activeMs = 0;
  let runningSince: number | null = null;
  let lastMark = 0;
  const records = new Map<string, QuestionTiming>();

  const elapsed = () => activeMs + (runningSince === null ? 0 : now() - runningSince);

  return {
    resume() {
      if (runningSince === null) runningSince = now();
    },
    pause() {
      if (runningSince === null) return;
      activeMs += now() - runningSince;
      runningSince = null;
    },
    answer(questionId: string) {
      const existing = records.get(questionId);
      if (existing) {
        existing.changes += 1;
        return;
      }
      const at = elapsed();
      records.set(questionId, { questionId, latencyMs: Math.round(at - lastMark), changes: 0 });
      lastMark = at;
    },
    snapshot(resumedFromDraft = false): TestTiming {
      return {
        totalMs: Math.round(elapsed()),
        questions: [...records.values()].map((record) => ({ ...record })),
        ...(resumedFromDraft ? { resumedFromDraft: true } : {}),
      };
    },
  };
}

export interface TimingSummary {
  totalMs: number;
  averageMs: number;
  answered: number;
  revised: number;
  rushed: boolean;
  slowest: QuestionTiming[];
}

export function summariseTiming(timing: TestTiming): TimingSummary {
  const answered = timing.questions.length;
  const averageMs = answered ? timing.totalMs / answered : 0;

  return {
    totalMs: timing.totalMs,
    averageMs,
    answered,
    revised: timing.questions.filter((question) => question.changes > 0).length,
    rushed: answered >= 3 && averageMs < rushedMsPerItem,
    slowest: [...timing.questions].sort((left, right) => right.latencyMs - left.latencyMs).slice(0, 3),
  };
}

export function formatDuration(ms: number): string {
  if (ms < 10_000) return `${(ms / 1000).toFixed(1)} s`;
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}
