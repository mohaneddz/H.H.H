import { english, type Translate } from '@/i18n/translate';

export type Intensity = 0 | 1 | 2 | 3;

export const bodyRegions = [
  { id: 'head', label: 'Head' },
  { id: 'throat', label: 'Throat' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'chest', label: 'Chest' },
  { id: 'stomach', label: 'Stomach' },
  { id: 'arms', label: 'Arms' },
  { id: 'hands', label: 'Hands' },
  { id: 'legs', label: 'Legs' },
] as const;

export type BodyRegionId = (typeof bodyRegions)[number]['id'];

export const intensityWords = ['', 'a little', 'clearly', 'strongly'] as const;

export function cycleIntensity(level: Intensity): Intensity {
  return ((level + 1) % 4) as Intensity;
}

export const needs = ['Rest', 'Connection', 'Safety', 'Respect', 'Autonomy', 'Clarity', 'Recognition', 'Fairness', 'Space', 'Support', 'Play', 'Meaning'] as const;
export type Need = (typeof needs)[number];

/** Needs that commonly sit underneath each emotion family, most likely first. */
const needsByFamily: Record<string, Need[]> = {
  fear: ['Safety', 'Clarity', 'Support'],
  anger: ['Fairness', 'Respect', 'Autonomy'],
  sadness: ['Connection', 'Support', 'Rest'],
  shame: ['Respect', 'Connection', 'Recognition'],
  joy: ['Play', 'Connection', 'Meaning'],
  calm: ['Space', 'Rest', 'Meaning'],
};

export function suggestNeeds(familyIds: string[]): Need[] {
  return [...new Set(familyIds.flatMap((id) => needsByFamily[id] ?? []))];
}

export const tinySteps: Record<Need, string[]> = {
  Rest: ['Lie down for ten minutes with no screen', 'Cancel or move one thing today', 'Go to bed half an hour earlier'],
  Connection: ['Send a short message to someone you like', 'Ask someone how their day went and listen', 'Sit somewhere with people around'],
  Safety: ['Breathe out slowly, longer than you breathe in, five times', 'Write down what you would do if the worst happened', 'Go somewhere that feels steady'],
  Respect: ['Say plainly what you need, once', 'Write the sentence you wish you had said', 'Step away from the conversation for now'],
  Autonomy: ['Make one choice today that is only yours', 'Say no to one small request', 'Decide the order of your next three tasks'],
  Clarity: ['Write down the one question you need answered', 'Ask the person directly instead of guessing', 'Split the problem into what you know and what you do not'],
  Recognition: ['Tell someone what you did well this week', 'Write down three things you handled', 'Ask for feedback on something you finished'],
  Fairness: ['Write down what fair would look like', 'Raise it calmly with the person involved', 'Decide what you will accept and what you will not'],
  Space: ['Take a walk alone', 'Turn notifications off for an hour', 'Close the door for twenty minutes'],
  Support: ['Ask for one specific kind of help', 'Tell someone how you are actually doing', 'Hand off one task'],
  Play: ['Do something for fun with no goal', 'Put on music you loved at fifteen', 'Try something silly for five minutes'],
  Meaning: ['Write down why this matters to you', 'Do one small thing for someone else', 'Spend ten minutes on something you care about'],
};

export function describeFeeling({
  trigger,
  feelings,
  body,
  needs: chosenNeeds,
  step,
}: {
  trigger: string;
  feelings: string[];
  body: Partial<Record<BodyRegionId, Intensity>>;
  needs: string[];
  step: string;
}, tx: Translate = english): string {
  const felt = bodyRegions
    .filter((region) => (body[region.id] ?? 0) > 0)
    .map((region) => `${tx(region.label).toLowerCase()} (${tx(intensityWords[body[region.id]!])})`);

  return [
    trigger.trim() ? tx('What happened: {list}', { list: trigger.trim() }) : '',
    feelings.length ? tx('Feeling: {name}', { name: feelings.map((item) => tx(item)).join(', ') }) : '',
    felt.length ? tx('In my body: {list}', { list: felt.join(', ') }) : '',
    chosenNeeds.length ? tx('What I need: {list}', { list: chosenNeeds.map((item) => tx(item)).join(', ') }) : '',
    step.trim() ? tx('Tiny step: {text}', { text: tx(step.trim()) }) : '',
  ]
    .filter(Boolean)
    .join('\n');
}
