import { english, type Translate } from '@/i18n/translate';

export type Zone = 'control' | 'influence' | 'outside';
export type Weight = 1 | 2 | 3;

export interface ThoughtPiece {
  id: number;
  text: string;
  zone: Zone | null;
}

export interface EvidenceItem {
  id: number;
  text: string;
  side: 'for' | 'against';
  weight: Weight;
}

export const zones: Array<{ id: Zone; label: string; hint: string }> = [
  { id: 'control', label: 'I control this', hint: 'Your own actions, words and choices' },
  { id: 'influence', label: 'I can influence it', hint: 'You can nudge it, not decide it' },
  { id: 'outside', label: 'Out of my hands', hint: 'Other people, the past, chance' },
];

export const thinkingTraps = [
  { label: 'Catastrophising', example: 'Jumping to the worst possible outcome' },
  { label: 'Mind reading', example: 'Assuming you know what others think' },
  { label: 'All-or-nothing', example: 'If it is not perfect, it is a failure' },
  { label: 'Fortune telling', example: 'Predicting the future as if it were fact' },
  { label: 'Should statements', example: 'Rules about how you or others must be' },
  { label: 'Personalising', example: 'Taking the blame for things outside your control' },
  { label: 'Rehearsing', example: 'Replaying or pre-playing a conversation on loop' },
];

export function cycleWeight(weight: Weight): Weight {
  return weight === 3 ? 1 : ((weight + 1) as Weight);
}

const maxTilt = 18;
const degreesPerPoint = 4;

/** Positive angles tip the beam towards the evidence that supports the thought. */
export function evidenceBalance(items: EvidenceItem[]) {
  const forWeight = items.filter((item) => item.side === 'for').reduce((total, item) => total + item.weight, 0);
  const againstWeight = items.filter((item) => item.side === 'against').reduce((total, item) => total + item.weight, 0);
  const angle = Math.max(-maxTilt, Math.min(maxTilt, (forWeight - againstWeight) * degreesPerPoint));
  const lean: 'for' | 'against' | 'even' = forWeight === againstWeight ? 'even' : forWeight > againstWeight ? 'for' : 'against';
  return { forWeight, againstWeight, angle, lean };
}

export function describeUnpacking({
  thought,
  pieces,
  evidence,
  traps,
  nextStep,
}: {
  thought: string;
  pieces: ThoughtPiece[];
  evidence: EvidenceItem[];
  traps: string[];
  nextStep: string;
}, tx: Translate = english): string {
  const balance = evidenceBalance(evidence);
  const inZone = (zone: Zone) => pieces.filter((piece) => piece.zone === zone).map((piece) => piece.text);
  const lines = [tx('Thought: {text}', { text: thought.trim() })];

  for (const zone of zones) {
    const items = inZone(zone.id);
    if (items.length) lines.push(`${tx(zone.label)}: ${items.join(', ')}`);
  }
  if (evidence.length) {
    lines.push(tx('Evidence: {for} for, {against} against', { for: balance.forWeight, against: balance.againstWeight }));
  }
  if (traps.length) lines.push(tx('Thinking traps: {list}', { list: traps.map((item) => tx(item)).join(', ') }));
  if (nextStep.trim()) lines.push(tx('Next step: {text}', { text: nextStep.trim() }));

  return lines.join('\n');
}
