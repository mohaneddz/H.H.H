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

export function buildOpeningLine({ situation, feeling, need, request }: { situation: string; feeling: string; need: string; request: string }): string {
  const parts: string[] = [];
  if (situation.trim()) parts.push(`When ${trimEnd(situation)},`);
  if (feeling && need) parts.push(`I felt ${feeling.toLowerCase()} because I need ${need.toLowerCase()}.`);
  else if (feeling) parts.push(`I felt ${feeling.toLowerCase()}.`);
  else if (need) parts.push(`I need ${need.toLowerCase()}.`);
  if (request.trim()) parts.push(`Would you be willing to ${trimEnd(request).replace(/^to /i, '')}?`);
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
}): string {
  const shared = commonNeeds(myNeeds, theirNeeds);
  return [
    myNeeds.length ? `I need: ${myNeeds.join(', ')}` : '',
    theirNeeds.length ? `They might need: ${theirNeeds.join(', ')}` : '',
    shared.length ? `Common ground: ${shared.join(', ')}` : '',
    theirView.trim() ? `Their side: ${theirView.trim()}` : '',
    `Heat: ${heat}/10`,
    opening ? `Opening: ${opening}` : '',
    boundary.trim() ? `I will not accept: ${boundary.trim()}` : '',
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
}): string {
  return [
    moments.length ? `What happened: ${moments.map((moment) => `${moment.text} (${moment.heat})`).join(' → ')}` : '',
    landed.length ? `I felt: ${landed.join(', ')}` : '',
    `My part: about ${myShare}%`,
    repairs.length ? `Repair: ${repairs.join('; ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
