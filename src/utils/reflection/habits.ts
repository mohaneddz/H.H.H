import { english, type Translate } from '@/i18n/translate';

export type LoopNode = 'cue' | 'routine' | 'reward';

export const cueOptions = ['A time of day', 'A place', 'A feeling', 'Other people', 'Finishing something', 'Boredom', 'Tiredness'];

export const rewardOptions = ['Relief', 'Distraction', 'Comfort', 'Energy', 'Connection', 'A break', 'Pleasure', 'Avoiding something'] as const;
export type Reward = (typeof rewardOptions)[number];

/** Replacement routines that tend to give a similar reward to the habit they replace. */
const routinesByReward: Record<Reward, string[]> = {
  Relief: ['Take five slow breaths by an open window', 'Write the worry down and close the notebook'],
  Distraction: ['Read two pages of a book', 'Do a short puzzle or crossword'],
  Comfort: ['Make a hot drink and sit down with it', 'Take a warm shower'],
  Energy: ['Drink a glass of cold water and walk for a few minutes', 'Do ten squats or a quick stretch'],
  Connection: ['Text one friend', 'Go and talk to someone nearby'],
  'A break': ['Step outside for five minutes', 'Stand up and look out of a window'],
  Pleasure: ['Play one song you love with your eyes closed', 'Eat a piece of fruit slowly'],
  'Avoiding something': ['Do the first two minutes of the thing you are avoiding', 'Write down the very next step of it'],
};

export function suggestRoutines(rewards: string[]): string[] {
  return [...new Set(rewards.flatMap((reward) => routinesByReward[reward as Reward] ?? []))];
}

/** Lowercases the first letter so a phrase reads mid-sentence, but leaves "I" and acronyms alone. */
function lowerFirst(text: string) {
  if (/^(I\b|[A-Z]{2})/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** The implementation-intention form: "When [cue], I will [routine]." */
export function buildPlan(cue: string, routine: string, tx: Translate = english): string {
  if (!cue.trim() || !routine.trim()) return '';
  return tx('When {cue}, I will {routine}.', { cue: lowerFirst(cue.trim()).replace(/[.,]+$/, ''), routine: lowerFirst(routine.trim()).replace(/\.+$/, '') });
}

export function loopProgress({ cues, habit, rewards }: { cues: string[]; habit: string; rewards: string[] }): Record<LoopNode, boolean> {
  return { cue: cues.length > 0, routine: habit.trim().length > 0, reward: rewards.length > 0 };
}

export function describeHabitLoop({
  habit,
  cues,
  cueDetail,
  rewards,
  newRoutine,
  plan,
}: {
  habit: string;
  cues: string[];
  cueDetail: string;
  rewards: string[];
  newRoutine: string;
  plan: string;
}, tx: Translate = english): string {
  return [
    habit.trim() ? tx('Habit: {text}', { text: habit.trim() }) : '',
    cues.length ? tx('Cue: {list}', { list: `${cues.map((item) => tx(item)).join(', ')}${cueDetail.trim() ? ` (${cueDetail.trim()})` : ''}` }) : '',
    rewards.length ? tx('Reward: {list}', { list: rewards.map((item) => tx(item)).join(', ') }) : '',
    newRoutine.trim() ? tx('New routine: {text}', { text: tx(newRoutine.trim()) }) : '',
    plan.trim() ? tx('Plan: {text}', { text: plan.trim() }) : '',
  ]
    .filter(Boolean)
    .join('\n');
}
