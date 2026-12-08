import { Timer, TriangleAlert } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { TestQuestion } from '@/types/test';
import type { TestTiming } from '@/types/result';
import { formatDuration, summariseTiming } from '@/utils/timing';

export function AnswerTimingCard({ timing, questions }: { timing: TestTiming; questions: TestQuestion[] }) {
  const summary = summariseTiming(timing);
  if (!summary.answered) return null;

  const promptFor = (questionId: string) => questions.find((question) => question.id === questionId)?.prompt ?? questionId;

  return (
    <Card className='space-y-4 border-[var(--color-panel-border)] bg-[var(--color-panel)]'>
      <div className='flex items-center gap-2'>
        <Timer size={16} className='text-[var(--color-primary)]' />
        <h3 className='text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>How you answered</h3>
      </div>

      <dl className='grid gap-3 sm:grid-cols-3'>
        <div className='rounded-[1rem] bg-[var(--color-surface-soft)] p-3'>
          <dt className='text-xs text-[var(--color-muted)]'>Time taken</dt>
          <dd className='font-heading text-2xl text-[var(--color-text-strong)]'>{formatDuration(summary.totalMs)}</dd>
        </div>
        <div className='rounded-[1rem] bg-[var(--color-surface-soft)] p-3'>
          <dt className='text-xs text-[var(--color-muted)]'>Per question, on average</dt>
          <dd className='font-heading text-2xl text-[var(--color-text-strong)]'>{formatDuration(summary.averageMs)}</dd>
        </div>
        <div className='rounded-[1rem] bg-[var(--color-surface-soft)] p-3'>
          <dt className='text-xs text-[var(--color-muted)]'>Answers you changed</dt>
          <dd className='font-heading text-2xl text-[var(--color-text-strong)]'>{summary.revised}</dd>
        </div>
      </dl>

      {summary.rushed ? (
        <p className='flex items-start gap-2 rounded-[1rem] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3 text-sm text-[var(--color-warning-text)]'>
          <TriangleAlert size={14} className='mt-1 flex-none' />
          You answered in under two seconds per question on average, which is faster than most people can read each one. The score may say more about speed than about you; a slower retake will be more accurate.
        </p>
      ) : null}

      {summary.answered >= 3 ? (
        <div className='space-y-2'>
          <p className='text-sm text-[var(--color-muted)]'>The questions you spent longest on, often the ones that needed the most thought:</p>
          <ol className='space-y-2'>
            {summary.slowest.map((question) => (
              <li key={question.questionId} className='flex items-baseline justify-between gap-3 text-sm'>
                <span className='text-[var(--color-text-strong)]'>{promptFor(question.questionId)}</span>
                <span className='flex-none tabular-nums text-[var(--color-muted)]'>{formatDuration(question.latencyMs)}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <p className='text-xs text-[var(--color-muted)]'>
        Only time with this page on screen is counted.
        {timing.resumedFromDraft ? ' You finished this from a saved draft, so time spent before reopening it is missing.' : ''}
      </p>
    </Card>
  );
}
