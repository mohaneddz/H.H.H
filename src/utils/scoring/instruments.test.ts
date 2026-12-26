import { describe, expect, it } from 'vitest';
import { testsData } from '@/data/tests';
import { scoreTestForDefinition, toResultSummaryFromBreakdown } from '@/utils/scoring';
import type { AnswerValue } from '@/types/common';
import type { TestDefinition } from '@/types/test';

function getTest(slug: string): TestDefinition {
  const test = testsData.find((item) => item.slug === slug);
  if (!test) throw new Error(`No test with slug ${slug}`);
  return test;
}

function answerWithScores(test: TestDefinition, scores: number[]): Record<string, AnswerValue> {
  expect(scores).toHaveLength(test.questions.length);
  return Object.fromEntries(
    test.questions.map((question, index) => {
      const choice = question.choices?.find((option) => option.score === scores[index]);
      if (!choice) throw new Error(`${question.id} has no choice scoring ${scores[index]}`);
      return [question.id, choice.value];
    }),
  );
}

function run(slug: string, scores: number[]) {
  const test = getTest(slug);
  const answers = answerWithScores(test, scores);
  const breakdown = scoreTestForDefinition(test, answers);
  return { breakdown, summary: toResultSummaryFromBreakdown(test, breakdown, answers) };
}

function fill(length: number, value: number): number[] {
  return Array.from({ length }, () => value);
}

describe('GAD-7', () => {
  it.each([
    [fill(7, 0), 0, 'Minimal'],
    [[1, 1, 1, 1, 0, 0, 0], 4, 'Minimal'],
    [[1, 1, 1, 1, 1, 0, 0], 5, 'Mild'],
    [[2, 2, 2, 2, 1, 0, 0], 9, 'Mild'],
    [[2, 2, 2, 2, 2, 0, 0], 10, 'Moderate'],
    [[2, 2, 2, 2, 2, 2, 2], 14, 'Moderate'],
    [[3, 2, 2, 2, 2, 2, 2], 15, 'Severe'],
    [fill(7, 3), 21, 'Severe'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('gad-7', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('sums mixed answers item by item', () => {
    const { breakdown } = run('gad-7', [3, 0, 2, 1, 3, 0, 1]);
    expect(breakdown.totalScore).toBe(10);
    expect(breakdown.band?.label).toBe('Moderate');
  });
});

describe('GAD-2', () => {
  it.each([
    [[0, 0], 0, 'Lower likelihood'],
    [[1, 1], 2, 'Lower likelihood'],
    [[2, 1], 3, 'Positive screen threshold'],
    [[3, 3], 6, 'Positive screen threshold'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('gad-2', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });
});

describe('PHQ-8', () => {
  it.each([
    [fill(8, 0), 0, 'Minimal'],
    [[1, 1, 1, 1, 0, 0, 0, 0], 4, 'Minimal'],
    [[1, 1, 1, 1, 1, 0, 0, 0], 5, 'Mild'],
    [[2, 2, 2, 2, 2, 0, 0, 0], 10, 'Moderate'],
    [[2, 2, 2, 2, 2, 2, 2, 1], 15, 'Moderately severe'],
    [[3, 3, 3, 3, 3, 3, 2, 0], 20, 'Severe'],
    [fill(8, 3), 24, 'Severe'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('phq-8', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('has no item 9 and so no crisis signal even at the maximum', () => {
    const { summary } = run('phq-8', fill(8, 3));
    expect(summary.crisisSignal).toBeUndefined();
  });
});

describe('PHQ-2', () => {
  it.each([
    [[0, 0], 0, 'Lower likelihood'],
    [[1, 1], 2, 'Lower likelihood'],
    [[2, 1], 3, 'Positive screen threshold'],
    [[3, 3], 6, 'Positive screen threshold'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('phq-2', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });
});

describe('AUDIT', () => {
  it('scores abstinence as lower risk', () => {
    const { breakdown } = run('audit', fill(10, 0));
    expect(breakdown.totalScore).toBe(0);
    expect(breakdown.band?.label).toBe('Lower risk');
  });

  it.each([
    [[1, 1, 1, 1, 1, 1, 1, 0, 0, 0], 7, 'Lower risk'],
    [[1, 1, 1, 1, 1, 1, 1, 1, 0, 0], 8, 'Hazardous use'],
    [[2, 2, 2, 2, 2, 2, 2, 1, 0, 0], 15, 'Hazardous use'],
    [[2, 2, 2, 2, 2, 2, 2, 2, 0, 0], 16, 'Harmful use'],
    [[2, 2, 2, 2, 2, 2, 2, 2, 2, 0], 18, 'Harmful use'],
    [[2, 2, 2, 2, 2, 2, 2, 2, 2, 2], 20, 'Possible dependence'],
    [[4, 4, 4, 4, 4, 4, 4, 4, 4, 4], 40, 'Possible dependence'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('audit', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('scores injury and concern items 9 and 10 as 0, 2 or 4', () => {
    const test = getTest('audit');
    for (const id of ['audit-q9', 'audit-q10']) {
      const scores = test.questions.find((question) => question.id === id)?.choices?.map((choice) => choice.score);
      expect(scores).toEqual([0, 2, 4]);
    }
  });
});

describe('AUDIT-C', () => {
  it.each([
    [[0, 0, 0], 0, 'Lower risk range'],
    [[1, 1, 0], 2, 'Lower risk range'],
    [[1, 1, 1], 3, 'Elevated risk range'],
    [[4, 4, 4], 12, 'Elevated risk range'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('audit-c', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });
});

describe('WHO-5', () => {
  it.each([
    [fill(5, 0), 0, 'Lower well-being range'],
    [[3, 3, 2, 2, 2], 12, 'Lower well-being range'],
    [[3, 3, 3, 2, 2], 13, 'Higher well-being range'],
    [fill(5, 5), 25, 'Higher well-being range'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('who-5-well-being-index', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('reads higher scores as better, not worse', () => {
    const { breakdown } = run('who-5-well-being-index', fill(5, 5));
    expect(breakdown.normalizedScore).toBe(100);
    expect(getTest('who-5-well-being-index').scoring.higherIs).toBe('better');
  });
});

describe('PCL-5', () => {
  const clusters = { b: [0, 5], c: [5, 7], d: [7, 14], e: [14, 20] } as const;

  it('scores the maximum as 80 with all four clusters at their ceilings', () => {
    const { breakdown } = run('pcl-5', fill(20, 4));
    expect(breakdown.totalScore).toBe(80);
    const byId = Object.fromEntries((breakdown.domains ?? []).map((domain) => [domain.id, domain.score]));
    expect(byId).toMatchObject({ 'cluster-b': 20, 'cluster-c': 8, 'cluster-d': 28, 'cluster-e': 24 });
  });

  it('attributes items to the DSM-5 clusters B (1-5), C (6-7), D (8-14), E (15-20)', () => {
    for (const [cluster, [from, to]] of Object.entries(clusters)) {
      const scores = fill(20, 0).map((_, index) => (index >= from && index < to ? 4 : 0));
      const { breakdown } = run('pcl-5', scores);
      const scored = (breakdown.domains ?? []).filter((domain) => domain.score > 0);
      expect(scored.map((domain) => domain.id)).toEqual([`cluster-${cluster}`]);
      expect(breakdown.totalScore).toBe((to - from) * 4);
    }
  });

  it.each([
    [fill(20, 0), 0, 'Below common cutoff range'],
    [[4, 4, 4, 4, 4, 4, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 30, 'Below common cutoff range'],
    [[4, 4, 4, 4, 4, 4, 4, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 31, 'Common probable PTSD cutoff range'],
  ])('bands %j at %i as %s', (scores, total, label) => {
    const { breakdown } = run('pcl-5', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('raises an elevated signal above the cutoff and none below it', () => {
    expect(run('pcl-5', fill(20, 4)).summary.crisisSignal?.level).toBe('elevated');
    expect(run('pcl-5', fill(20, 1)).summary.crisisSignal).toBeUndefined();
  });
});

describe('SWLS', () => {
  it.each([
    [fill(5, 1), 5, 'Extremely dissatisfied'],
    [[2, 2, 2, 2, 1], 9, 'Extremely dissatisfied'],
    [[2, 2, 2, 2, 2], 10, 'Dissatisfied'],
    [[3, 3, 3, 3, 3], 15, 'Slightly dissatisfied'],
    [[4, 4, 4, 4, 4], 20, 'Neutral'],
    [[5, 4, 4, 4, 4], 21, 'Slightly satisfied'],
    [[5, 5, 5, 5, 5], 25, 'Slightly satisfied'],
    [[6, 5, 5, 5, 5], 26, 'Satisfied'],
    [[6, 6, 6, 6, 6], 30, 'Satisfied'],
    [[7, 6, 6, 6, 6], 31, 'Extremely satisfied'],
    [fill(5, 7), 35, 'Extremely satisfied'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('satisfaction-with-life-scale', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });

  it('maps the lowest possible answers to 0%', () => {
    const { breakdown } = run('satisfaction-with-life-scale', fill(5, 1));
    expect(breakdown.normalizedScore).toBe(0);
  });
});

describe('Kessler K10', () => {
  it.each([
    [fill(10, 1), 10, 'Low distress'],
    [[2, 2, 2, 2, 2, 1, 1, 1, 1, 1], 15, 'Low distress'],
    [[2, 2, 2, 2, 2, 2, 1, 1, 1, 1], 16, 'Moderate distress'],
    [[3, 2, 2, 2, 2, 2, 2, 2, 2, 2], 21, 'Moderate distress'],
    [[3, 3, 2, 2, 2, 2, 2, 2, 2, 2], 22, 'High distress'],
    [[3, 3, 3, 3, 3, 3, 3, 3, 3, 2], 29, 'High distress'],
    [fill(10, 3), 30, 'Very high distress'],
    [fill(10, 5), 50, 'Very high distress'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('kessler-distress-scale-k10', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });
});

describe('Kessler K6', () => {
  it.each([
    [fill(6, 0), 0, 'Below the K6 cut point'],
    [fill(6, 2), 12, 'Below the K6 cut point'],
    [[3, 2, 2, 2, 2, 2], 13, 'At or above the K6 cut point'],
    [fill(6, 4), 24, 'At or above the K6 cut point'],
  ])('scores %j as %i (%s)', (scores, total, label) => {
    const { breakdown } = run('kessler-distress-scale-k6', scores);
    expect(breakdown.totalScore).toBe(total);
    expect(breakdown.band?.label).toBe(label);
  });
});

describe('ASRS v1.1 screener', () => {
  const test = getTest('asrs-adhd-screener');
  const answered = (values: string[]) => Object.fromEntries(test.questions.map((question, index) => [question.id, values[index]]));
  const score = (values: string[]) => scoreTestForDefinition(test, answered(values));

  it('counts "sometimes" for the first three items only', () => {
    const result = score(fill6('sometimes'));
    expect(result.totalScore).toBe(3);
    expect(result.band?.label).toBe('Below the ADHD screening threshold');
  });

  it('reaches the threshold with four shaded answers', () => {
    const result = score(['sometimes', 'sometimes', 'sometimes', 'often', 'sometimes', 'rarely']);
    expect(result.totalScore).toBe(4);
    expect(result.band?.label).toBe('Consistent with adult ADHD symptoms');
  });

  it('runs from none to all six', () => {
    expect(score(fill6('never')).totalScore).toBe(0);
    expect(score(fill6('very-often')).totalScore).toBe(6);
  });
});

function fill6(value: string): string[] {
  return Array.from({ length: 6 }, () => value);
}
