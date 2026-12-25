import { english, type Translate } from '@/i18n/translate';

export const conflictFeelings = ['Hurt', 'Frustrated', 'Worried', 'Disappointed', 'Confused', 'Overwhelmed', 'Unheard', 'Embarrassed'];

export const landedFeelings = ['Heard', 'Dismissed', 'Defensive', 'Calm', 'Angry', 'Hurt', 'Relieved', 'Confused'];

export type Heat = 'calm' | 'tense' | 'heated';

export const repairMoves = [
  'Apologise for one specific thing',
  'Say what you meant to say',
  'Thank them for listening',
  'Ask how it felt for them',
  'Agree a time to finish the talk',
  'Give it a day before reaching out',
];

/** Needs both people share, in the order they appear in mine. */
export function commonNeeds(mine: string[], theirs: string[]): string[] {
  const theirSet = new Set(theirs);
  return mine.filter((need) => theirSet.has(need));
}

const blamePatterns: Array<{ pattern: RegExp; word: string; instead: string }> = [
  { pattern: /\balways\b/i, word: 'always', instead: 'naming the one time you mean' },
  { pattern: /\bnever\b/i, word: 'never', instead: 'naming the one time you mean' },
  { pattern: /\byou made me\b/i, word: 'you made me', instead: '"I felt…"' },
  { pattern: /\byou should\b/i, word: 'you should', instead: '"Would you be willing to…"' },
  { pattern: /\byou don'?t care\b/i, word: "you don't care", instead: 'describing what happened, not their motive' },
  { pattern: /\bwhy do you\b/i, word: 'why do you', instead: 'asking a question that is not an accusation' },
];

export function findBlameWords(text: string) {
  return blamePatterns.filter(({ pattern }) => pattern.test(text)).map(({ word, instead }) => ({ word, instead }));
}

export function heatAdvice(level: number): string {
  if (level >= 8) return 'This is very heated. Most people cannot listen above this point; wait until it drops below 6, even if that means tomorrow.';
  if (level >= 6) return 'Warm. Take a few slow breaths first and keep the opening short.';
  return 'Calm enough to talk. Start gently; the first thirty seconds set the tone.';
}

function trimEnd(text: string) {
  return text.trim().replace(/[.!?]+$/, '');
}

export function buildOpeningLine({ situation, feeling, need, request }: { situation: string; feeling: string; need: string; request: string }, tx: Translate = english): string {
  const parts: string[] = [];
  if (situation.trim()) parts.push(tx('When {situation},', { situation: trimEnd(situation) }));
  if (feeling && need) parts.push(tx('I felt {feeling} because I need {need}.', { feeling: tx(feeling).toLowerCase(), need: tx(need).toLowerCase() }));
  else if (feeling) parts.push(tx('I felt {feeling}.', { feeling: tx(feeling).toLowerCase() }));
  else if (need) parts.push(tx('I need {need}.', { need: tx(need).toLowerCase() }));
  if (request.trim()) parts.push(tx('Would you be willing to {request}?', { request: trimEnd(request).replace(/^to /i, '') }));
  return parts.join(' ');
}

export interface ConflictMoment {
  id: number;
  text: string;
  heat: Heat;
}

export function describeConflictBefore({
  myNeeds,
  theirNeeds,
  theirView,
  heat,
  opening,
  boundary,
}: {
  myNeeds: string[];
  theirNeeds: string[];
  theirView: string;
  heat: number;
  opening: string;
  boundary: string;
}, tx: Translate = english): string {
  const shared = commonNeeds(myNeeds, theirNeeds);
  return [
    myNeeds.length ? tx('I need: {list}', { list: myNeeds.map((item) => tx(item)).join(', ') }) : '',
    theirNeeds.length ? tx('They might need: {list}', { list: theirNeeds.map((item) => tx(item)).join(', ') }) : '',
    shared.length ? tx('Common ground: {list}', { list: shared.map((item) => tx(item)).join(', ') }) : '',
    theirView.trim() ? tx('Their side: {text}', { text: theirView.trim() }) : '',
    tx('Heat: {count}/10', { count: heat }),
    opening ? tx('Opening: {text}', { text: opening }) : '',
    boundary.trim() ? tx('I will not accept: {text}', { text: boundary.trim() }) : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function describeConflictAfter({
  moments,
  landed,
  myShare,
  repairs,
}: {
  moments: ConflictMoment[];
  landed: string[];
  myShare: number;
  repairs: string[];
}, tx: Translate = english): string {
  return [
    moments.length ? tx('What happened: {list}', { list: moments.map((moment) => `${moment.text} (${tx(moment.heat)})`).join(' → ') }) : '',
    landed.length ? tx('I felt: {list}', { list: landed.map((item) => tx(item)).join(', ') }) : '',
    tx('My part: about {count}%', { count: myShare }),
    repairs.length ? tx('Repair: {list}', { list: repairs.map((item) => tx(item)).join('; ') }) : '',
  ]
    .filter(Boolean)
    .join('\n');
}
