import type { AnswerValue } from '@/types/common';
import type { DomainScore, ScoringDomain, SeverityBand, TestDefinition, TestQuestion, TestScoreBreakdown } from '@/types/test';
import type { CrisisSignal, TestResultSummary } from '@/types/result';
import { crisisCopy } from '@/data/crisisResources';
import { formatEnglish, msg, type Message } from '@/i18n/message';

function readRawScore(question: TestQuestion, rawValue: AnswerValue): number {
  if (rawValue == null) return 0;

  const scoreFromValue = (value: string | number | boolean): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;

    const mapped = question.scoreMap?.[value];
    if (typeof mapped === 'number') return mapped;

    const match = question.choices?.find((choice) => choice.value === value);
    if (typeof match?.score === 'number') return match.score;

    return 0;
  };

  if (Array.isArray(rawValue)) {
    return rawValue.reduce((total, value) => total + scoreFromValue(value), 0);
  }

  if (typeof rawValue === 'object') {
    return 0;
  }

  return scoreFromValue(rawValue);
}

function choiceScoreRange(question: TestQuestion): [number, number] {
  const values = question.choices?.map((choice) => choice.score ?? 0) ?? [0];
  return [Math.min(...values), Math.max(...values)];
}

function readQuestionScore(question: TestQuestion, rawValue: AnswerValue): number {
  const rawScore = readRawScore(question, rawValue);
  if (!question.reverseScored || !question.choices?.length) return rawScore;
  const [min, max] = choiceScoreRange(question);
  return min + max - rawScore;
}

/** Lowest and highest score a single question can contribute. */
function questionScoreRange(question: TestQuestion): [number, number] {
  if (question.type === 'numeric-scale') {
    return [question.minValue ?? 0, question.maxValue ?? 0];
  }

  if (!question.choices?.length) return [0, 0];

  if (question.type === 'multi-select') {
    const scores = question.choices.map((choice) => choice.score ?? 0).sort((a, b) => b - a);
    const cap = question.maxSelections ?? scores.length;
    const floor = question.minSelections ?? 0;
    const max = scores.slice(0, cap).reduce((total, value) => total + Math.max(value, 0), 0);
    const min = [...scores].reverse().slice(0, floor).reduce((total, value) => total + value, 0);
    return [min, max];
  }

  return choiceScoreRange(question);
}

function sumRange(questions: TestQuestion[]): [number, number] {
  return questions.reduce<[number, number]>(
    (range, question) => {
      const [min, max] = questionScoreRange(question);
      return [range[0] + min, range[1] + max];
    },
    [0, 0],
  );
}

function toPercent(score: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.round(((score - min) / (max - min)) * 100);
}

function findBand(bands: SeverityBand[] | undefined, score: number) {
  return bands?.find((band) => score >= band.min && score <= band.max);
}

function scoreDomain(test: TestDefinition, domain: ScoringDomain, answers: Record<string, AnswerValue>): DomainScore {
  const questions = domain.questionIds
    .map((questionId) => test.questions.find((item) => item.id === questionId))
    .filter((question): question is TestQuestion => Boolean(question));

  const multiplier = domain.multiplier ?? 1;
  const score = questions.reduce((total, question) => total + readQuestionScore(question, answers[question.id]), 0) * multiplier;
  const [baseMin, baseMax] = sumRange(questions);
  const minScore = baseMin * multiplier;
  const maxScore = baseMax * multiplier;

  return {
    id: domain.id,
    label: domain.label,
    score,
    minScore,
    maxScore,
    percent: toPercent(score, minScore, maxScore),
    band: findBand(domain.cutoffBands, score),
    parentId: domain.parentId,
  };
}

function scoreMdq(answers: Record<string, AnswerValue>): TestScoreBreakdown {
  const symptomYesCount = Array.from({ length: 13 }, (_, index) => answers[`mdq-q${index + 1}`] === 'yes').filter(Boolean).length;
  const samePeriod = answers['mdq-q14'] === 'yes';
  const impairment = answers['mdq-q15'];
  const positive = symptomYesCount >= 7 && samePeriod && (impairment === 'moderate' || impairment === 'serious');

  return {
    totalScore: symptomYesCount,
    minScore: 0,
    maxScore: 13,
    normalizedScore: toPercent(symptomYesCount, 0, 13),
    band: positive
      ? { label: 'Positive screen rule met', min: 0, max: 0, description: 'the common MDQ rule is met (7+ symptoms, in the same period, with moderate or serious impact)' }
      : { label: 'Positive screen rule not met', min: 0, max: 0, description: 'the common MDQ positive-screen rule is not met' },
  };
}

export function scoreTestForDefinition(test: TestDefinition, answers: Record<string, AnswerValue>): TestScoreBreakdown {
  if (test.slug === 'mdq') {
    return scoreMdq(answers);
  }

  const totalScore = test.questions.reduce((total, question) => total + readQuestionScore(question, answers[question.id]), 0);
  const [computedMin, computedMax] = sumRange(test.questions);
  const minScore = test.scoring.minScore ?? computedMin;
  const maxScore = test.scoring.maxScore ?? computedMax;

  return {
    totalScore,
    minScore,
    maxScore,
    normalizedScore: toPercent(totalScore, minScore, maxScore),
    band: findBand(test.scoring.cutoffBands, totalScore),
    domains: test.scoring.domains?.map((domain) => scoreDomain(test, domain, answers)),
  };
}

export function detectCrisisSignal(
  test: TestDefinition,
  answers: Record<string, AnswerValue>,
  breakdown: TestScoreBreakdown,
): CrisisSignal | undefined {
  if (test.slug === 'c-ssrs') {
    const activeIdeation = ['cssrs-q2', 'cssrs-q3', 'cssrs-q4', 'cssrs-q5'].some((id) => answers[id] === 'yes');
    const behavior = answers['cssrs-q6'] === 'yes';
    const passiveOnly = answers['cssrs-q1'] === 'yes' && !activeIdeation && !behavior;

    if (activeIdeation || behavior) {
      return { level: 'urgent', reason: 'Your answers include active suicidal thoughts, a plan, intent, or a related behavior.' };
    }
    if (passiveOnly) {
      return { level: 'elevated', reason: 'Your answers include a wish to be dead or to not wake up.' };
    }
    return undefined;
  }

  if (test.slug === 'phq-9') {
    const question = test.questions.find((item) => item.id === 'phq9-q9');
    if (question && readQuestionScore(question, answers['phq9-q9']) > 0) {
      return { level: 'urgent', reason: 'You indicated some thoughts of self-harm or being better off dead.' };
    }
  }

  if (test.slug === 'pcl-5' && breakdown.band?.label === 'Common probable PTSD cutoff range') {
    return { level: 'elevated', reason: 'Your responses fall in the common probable PTSD cutoff range.' };
  }

  if (test.slug === 'mdq' && breakdown.band?.label === 'Positive screen rule met') {
    return { level: 'elevated', reason: 'Your answers meet the common MDQ positive screen rule for bipolar-spectrum symptoms.' };
  }

  return undefined;
}

function worstDomainSeverity(test: TestDefinition, domains: DomainScore[]) {
  let worst: { domain: DomainScore; band: SeverityBand; rank: number } | undefined;

  for (const domain of domains) {
    if (!domain.band) continue;
    const definition = test.scoring.domains?.find((item) => item.id === domain.id);
    const rank = definition?.cutoffBands?.findIndex((band) => band.label === domain.band!.label) ?? -1;
    if (rank < 0) continue;
    if (!worst || rank > worst.rank) worst = { domain, band: domain.band, rank };
  }

  return worst;
}

/** Where a score sits within its own range. Without population norms this is all that can honestly be said. */
function rangeLevel(percent: number): 'low' | 'middle' | 'high' {
  if (percent < 34) return 'low';
  if (percent < 67) return 'middle';
  return 'high';
}

const levelWords = { low: 'Lower', middle: 'Moderate', high: 'Higher' } as const;

function describeTopLevelDomains(domains: DomainScore[]) {
  const topLevel = domains.filter((domain) => !domain.parentId);
  const ranked = [...topLevel].sort((a, b) => b.percent - a.percent);
  // Never list a domain as both most and least pronounced.
  const count = Math.min(2, Math.max(1, Math.floor(topLevel.length / 2)));
  return { topLevel, highest: ranked.slice(0, count), lowest: ranked.slice(-count).reverse() };
}

function domainDefinition(test: TestDefinition, id: string) {
  return test.scoring.domains?.find((domain) => domain.id === id);
}

function matchProfile(test: TestDefinition, domains: DomainScore[]) {
  return test.scoring.profiles?.find((profile) =>
    Object.entries(profile.when).every(([id, side]) => {
      const domain = domains.find((item) => item.id === id);
      return domain !== undefined && domain.percent >= 50 === (side === 'high');
    }),
  );
}

const nonMeaningBySignal = {
  crisis: ['It is not a diagnosis.', 'It is not a substitute for a real risk assessment by a professional.', 'Reaching out for support is not an overreaction.'],
  screener: ['It is not a diagnosis.', 'A screening tool can be wrong in either direction.', 'Only a qualified professional can properly assess this.'],
  trait: ['It is not a judgement — every trait level has trade-offs.', 'Levels are relative to this scale, not compared with other people.', 'Traits shift with context, age, and effort.'],
  reflection: ['It is not a diagnosis.', 'It does not define your identity.', 'It is one snapshot, not your whole story.'],
};

export function toResultSummaryFromBreakdown(
  test: TestDefinition,
  breakdown: TestScoreBreakdown,
  answers: Record<string, AnswerValue> = {},
): TestResultSummary {
  const crisisSignal = detectCrisisSignal(test, answers, breakdown);
  const direction = test.scoring.higherIs;
  const domains = breakdown.domains ?? [];
  const isScreener = test.tags.includes('clinical-screener');
  const band = breakdown.band;
  const worstDomain = !band ? worstDomainSeverity(test, domains) : undefined;
  const isTraitProfile = direction === 'neutral' && domains.length > 0;
  const level = rangeLevel(breakdown.normalizedScore);
  const range = { score: breakdown.totalScore, min: breakdown.minScore, max: breakdown.maxScore };
  const scoreLine = msg('Score: {score} of a possible {min}–{max}', range);
  const screeningNote = msg('This is a screening signal for reflection, not a diagnosis; if it feels relevant, it may be worth discussing with a doctor or therapist.');
  const repeatNote = msg('Retake in two to four weeks to see whether this is a pattern or a passing phase.');

  let pattern: Message;
  let meaning: Message[];
  let strengths: Message[];
  let growthAreas: Message[];
  let nonMeaning: string[];

  if (crisisSignal) {
    pattern = msg(crisisCopy[crisisSignal.level].title);
    meaning = [msg(crisisCopy[crisisSignal.level].body)];
    strengths = [msg(crisisSignal.reason)];
    growthAreas = [msg('Talk to someone today — a crisis line, a doctor, or a person you trust.')];
    nonMeaning = nonMeaningBySignal.crisis;
  } else if (band) {
    pattern = msg(band.label);
    meaning = [
      band.description
        ? msg('Your score ({score} of a possible {min}–{max}) falls in the "{label}" range — {description}.', { ...range, label: band.label, description: band.description })
        : msg('Your score ({score} of a possible {min}–{max}) falls in the "{label}" range.', { ...range, label: band.label }),
    ];
    if (isScreener) meaning.push(screeningNote);
    strengths = [scoreLine, msg('Range: {label}', { label: band.label })];
    growthAreas = isScreener
      ? [repeatNote, msg('If this range feels heavy, share the result with a professional.')]
      : [msg('Notice which questions pulled your score the most.'), msg('Retake later to see how it moves.')];

    // For multi-area tests, point at the area that most needs attention and what to try there.
    const topLevel = domains.filter((domain) => !domain.parentId);
    if (topLevel.length > 1 && direction !== 'neutral' && !isScreener) {
      const ranked = [...topLevel].sort((a, b) => (direction === 'worse' ? b.percent - a.percent : a.percent - b.percent));
      const focus = domainDefinition(test, ranked[0].id);
      const strongest = ranked[ranked.length - 1];
      strengths = [scoreLine, msg('Strongest area: {label}', { label: strongest.label }), msg('Most room to grow: {label}', { label: ranked[0].label })];
      if (focus?.description) meaning.push(msg('The area pulling hardest is {label}.', { label: focus.label.toLowerCase() }), msg(focus.description));
      if (focus?.tip) growthAreas = [msg(focus.tip), msg('Retake in a few weeks to see how it moves.')];
    }
    nonMeaning = isScreener ? nonMeaningBySignal.screener : nonMeaningBySignal.reflection;
  } else if (worstDomain) {
    pattern = msg('{label}: {band}', { label: worstDomain.domain.label, band: worstDomain.band.label });
    meaning = [
      msg('Your {label} subscale falls in the "{band}" range. The other subscales are broken out below.', {
        label: worstDomain.domain.label.toLowerCase(),
        band: worstDomain.band.label,
      }),
      screeningNote,
    ];
    strengths = domains.map((domain) =>
      domain.band
        ? msg('{label}: {score} ({band})', { label: domain.label, score: domain.score, band: domain.band.label })
        : msg('{label}: {score}', { label: domain.label, score: domain.score }),
    );
    growthAreas = [repeatNote, msg('If a subscale feels heavy, share the result with a professional.')];
    nonMeaning = nonMeaningBySignal.screener;
  } else if (isTraitProfile) {
    const { topLevel, highest, lowest } = describeTopLevelDomains(domains);
    const profile = matchProfile(test, domains);
    const top = domainDefinition(test, highest[0].id);
    const rangeNote = msg("Levels are positions on this scale's own range, not comparisons with other people.");
    pattern = profile ? msg(profile.label) : msg('Most pronounced: {label}', { label: highest[0].label });
    if (profile) meaning = [msg(profile.description), rangeNote];
    else if (top?.description) {
      meaning = [msg('{label}:', { label: top.label }), msg(top.description)];
      if (top.tip) meaning.push(msg('Try this:'), msg(top.tip));
    } else {
      meaning = [
        msg('Across the {count} areas measured, these stood out as highest: {names}.', { count: topLevel.length, names: highest.map((item) => item.label).join(', ') }),
        msg('Lowest: {names}.', { names: lowest.map((item) => item.label).join(', ') }),
        rangeNote,
      ];
    }
    const describe = (domain: DomainScore) =>
      msg('{label} — {level} ({percent}%)', { label: domain.label, level: levelWords[rangeLevel(domain.percent)].toLowerCase(), percent: domain.percent });
    strengths = highest.map(describe);
    growthAreas = lowest.map(describe);
    nonMeaning = nonMeaningBySignal.trait;
  } else {
    const good = direction === 'better' ? level === 'high' : direction === 'worse' ? level === 'low' : undefined;
    const theme = test.category.toLowerCase();
    pattern = msg(direction === 'worse' ? '{level} strain on this scale' : '{level} score on this scale', { level: levelWords[level] });
    const sentence =
      good === true
        ? 'Your answers ({score} of a possible {min}–{max}) suggest {theme} is a relatively steady area for you right now.'
        : good === false
          ? 'Your answers ({score} of a possible {min}–{max}) suggest {theme} is taking more out of you right now. A small next step will help more than a full reset.'
          : 'Your answers ({score} of a possible {min}–{max}) sit in the middle of this scale — some parts of {theme} are working, some are not.';
    meaning = [msg(sentence, { ...range, theme })];
    strengths = [scoreLine];
    growthAreas = [msg('Pick one answer that surprised you and write down why.')];
    nonMeaning = isScreener ? nonMeaningBySignal.screener : nonMeaningBySignal.reflection;
  }

  return {
    id: `result-${Date.now()}`,
    userId: 'local-user',
    testId: test.id,
    testTitle: test.title,
    score: breakdown.normalizedScore,
    rawScore: breakdown.totalScore,
    minScore: breakdown.minScore,
    maxScore: breakdown.maxScore,
    higherIs: direction,
    band,
    pattern: formatEnglish(pattern),
    strengths: strengths.map(formatEnglish),
    growthAreas: growthAreas.map(formatEnglish),
    meaning: meaning.map(formatEnglish).join(' '),
    i18n: { pattern, meaning, strengths, growthAreas },
    nonMeaning,
    createdAt: new Date().toISOString(),
    crisisSignal,
    domains: breakdown.domains,
  };
}
