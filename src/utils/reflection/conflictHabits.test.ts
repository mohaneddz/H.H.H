import { describe, expect, it } from 'vitest';
import { buildOpeningLine, commonNeeds, describeConflictAfter, findBlameWords, heatAdvice } from '@/utils/reflection/conflict';
import { buildPlan, describeHabitLoop, loopProgress, rewardOptions, suggestRoutines } from '@/utils/reflection/habits';

describe('conflict', () => {
  it('finds the needs both people share', () => {
    expect(commonNeeds(['Respect', 'Rest', 'Clarity'], ['Clarity', 'Respect'])).toEqual(['Respect', 'Clarity']);
    expect(commonNeeds(['Rest'], [])).toEqual([]);
  });

  it('flags blaming words without false hits inside other words', () => {
    expect(findBlameWords('You ALWAYS do this and you made me late').map((item) => item.word)).toEqual(['always', 'you made me']);
    expect(findBlameWords('Nevertheless, I was hurt')).toEqual([]);
  });

  it('builds the full opening line from its parts', () => {
    expect(buildOpeningLine({ situation: 'plans changed last minute.', feeling: 'Frustrated', need: 'Clarity', request: 'to tell me a day ahead' })).toBe(
      'When plans changed last minute, I felt frustrated because I need clarity. Would you be willing to tell me a day ahead?',
    );
  });

  it('builds a partial opening line without dangling words', () => {
    expect(buildOpeningLine({ situation: '', feeling: 'Hurt', need: '', request: '' })).toBe('I felt hurt.');
    expect(buildOpeningLine({ situation: '', feeling: '', need: 'Rest', request: '' })).toBe('I need rest.');
    expect(buildOpeningLine({ situation: '', feeling: '', need: '', request: '' })).toBe('');
  });

  it('advises waiting when the heat is high', () => {
    expect(heatAdvice(9)).toMatch(/wait/);
    expect(heatAdvice(3)).toMatch(/Calm enough/);
  });

  it('describes the debrief in order', () => {
    expect(
      describeConflictAfter({
        moments: [{ id: 1, text: 'I raised it', heat: 'calm' }, { id: 2, text: 'they raised their voice', heat: 'heated' }],
        landed: ['Defensive'],
        myShare: 40,
        repairs: ['Thank them for listening'],
      }),
    ).toBe('What happened: I raised it (calm) → they raised their voice (heated)\nI felt: Defensive\nMy part: about 40%\nRepair: Thank them for listening');
  });
});

describe('habits', () => {
  it('has replacement routines for every reward', () => {
    for (const reward of rewardOptions) expect(suggestRoutines([reward]).length).toBeGreaterThanOrEqual(2);
  });

  it('suggests routines for several rewards without repeats', () => {
    expect(suggestRoutines(['Comfort', 'Comfort']).length).toBe(2);
    expect(suggestRoutines([])).toEqual([]);
  });

  it('writes the plan as an implementation intention', () => {
    expect(buildPlan('I get into bed,', 'Read two pages of a book.')).toBe('When I get into bed, I will read two pages of a book.');
    expect(buildPlan('It is 4pm', 'Drink a glass of cold water')).toBe('When it is 4pm, I will drink a glass of cold water.');
    expect(buildPlan('TV goes off', 'Text one friend')).toBe('When TV goes off, I will text one friend.');
    expect(buildPlan('', 'walk')).toBe('');
  });

  it('marks loop nodes as filled', () => {
    expect(loopProgress({ cues: ['Boredom'], habit: ' ', rewards: [] })).toEqual({ cue: true, routine: false, reward: false });
  });

  it('describes the loop', () => {
    expect(describeHabitLoop({ habit: 'Scrolling', cues: ['Tiredness'], cueDetail: 'in bed', rewards: ['Distraction'], newRoutine: '', plan: '' })).toBe(
      'Habit: Scrolling\nCue: Tiredness (in bed)\nReward: Distraction',
    );
  });
});
