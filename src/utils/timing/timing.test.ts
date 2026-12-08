import { describe, expect, it } from 'vitest';
import { createAnswerClock, formatDuration, summariseTiming } from '@/utils/timing';

function fakeClock() {
  let time = 0;
  return { now: () => time, advance: (ms: number) => { time += ms; } };
}

describe('createAnswerClock', () => {
  it('records the latency before each first answer', () => {
    const time = fakeClock();
    const clock = createAnswerClock(time.now);
    clock.resume();
    time.advance(4000);
    clock.answer('q1');
    time.advance(2500);
    clock.answer('q2');

    const timing = clock.snapshot();
    expect(timing.totalMs).toBe(6500);
    expect(timing.questions).toEqual([
      { questionId: 'q1', latencyMs: 4000, changes: 0 },
      { questionId: 'q2', latencyMs: 2500, changes: 0 },
    ]);
  });

  it('counts later answers to the same question as changes without moving the mark', () => {
    const time = fakeClock();
    const clock = createAnswerClock(time.now);
    clock.resume();
    time.advance(1000);
    clock.answer('q1');
    time.advance(3000);
    clock.answer('q1');
    clock.answer('q1');
    time.advance(1000);
    clock.answer('q2');

    const [first, second] = clock.snapshot().questions;
    expect(first.changes).toBe(2);
    expect(second.latencyMs).toBe(4000);
  });

  it('leaves out time while the page is hidden', () => {
    const time = fakeClock();
    const clock = createAnswerClock(time.now);
    clock.resume();
    time.advance(2000);
    clock.pause();
    time.advance(60_000);
    clock.resume();
    time.advance(1000);
    clock.answer('q1');

    const timing = clock.snapshot();
    expect(timing.totalMs).toBe(3000);
    expect(timing.questions[0].latencyMs).toBe(3000);
  });

  it('marks a timing that continued from a draft', () => {
    expect(createAnswerClock(() => 0).snapshot(true).resumedFromDraft).toBe(true);
    expect(createAnswerClock(() => 0).snapshot().resumedFromDraft).toBeUndefined();
  });
});

describe('summariseTiming', () => {
  const questions = [
    { questionId: 'a', latencyMs: 1200, changes: 0 },
    { questionId: 'b', latencyMs: 9000, changes: 1 },
    { questionId: 'c', latencyMs: 3000, changes: 0 },
    { questionId: 'd', latencyMs: 4800, changes: 2 },
  ];

  it('finds the slowest questions and the revised ones', () => {
    const summary = summariseTiming({ totalMs: 18_000, questions });
    expect(summary.averageMs).toBe(4500);
    expect(summary.revised).toBe(2);
    expect(summary.slowest.map((question) => question.questionId)).toEqual(['b', 'd', 'c']);
    expect(summary.rushed).toBe(false);
  });

  it('flags an average under two seconds per item as rushed', () => {
    const fast = questions.map((question) => ({ ...question, latencyMs: 900 }));
    expect(summariseTiming({ totalMs: 3600, questions: fast }).rushed).toBe(true);
  });

  it('does not judge very short tests as rushed', () => {
    const two = [{ questionId: 'a', latencyMs: 800, changes: 0 }, { questionId: 'b', latencyMs: 700, changes: 0 }];
    expect(summariseTiming({ totalMs: 1500, questions: two }).rushed).toBe(false);
  });
});

describe('formatDuration', () => {
  it.each([
    [1234, '1.2 s'],
    [42_000, '42 s'],
    [60_000, '1 min'],
    [252_400, '4 min 12 s'],
  ])('formats %i ms as %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});
