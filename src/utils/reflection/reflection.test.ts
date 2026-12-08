import { describe, expect, it } from 'vitest';
import { cycleWeight, describeUnpacking, evidenceBalance, type EvidenceItem } from '@/utils/reflection/overthinking';
import { cycleIntensity, describeFeeling, needs, suggestNeeds, tinySteps } from '@/utils/reflection/feelings';

describe('evidenceBalance', () => {
  const item = (side: 'for' | 'against', weight: 1 | 2 | 3, id = Math.random()): EvidenceItem => ({ id, text: 'x', side, weight });

  it('is level with no evidence', () => {
    expect(evidenceBalance([])).toMatchObject({ angle: 0, lean: 'even' });
  });

  it('tips towards the heavier side by weight, not by count', () => {
    const balance = evidenceBalance([item('for', 1), item('for', 1), item('against', 3)]);
    expect(balance).toMatchObject({ forWeight: 2, againstWeight: 3, lean: 'against' });
    expect(balance.angle).toBeLessThan(0);
  });

  it('caps the tilt', () => {
    const heavy = Array.from({ length: 10 }, (_, index) => item('for', 3, index));
    expect(evidenceBalance(heavy).angle).toBe(18);
  });
});

describe('cycleWeight', () => {
  it('goes 1, 2, 3 and back to 1', () => {
    expect([cycleWeight(1), cycleWeight(2), cycleWeight(3)]).toEqual([2, 3, 1]);
  });
});

describe('describeUnpacking', () => {
  it('groups pieces by zone and leaves out empty sections', () => {
    const text = describeUnpacking({
      thought: ' They think I messed up ',
      pieces: [
        { id: 1, text: 'my report', zone: 'control' },
        { id: 2, text: 'what my boss thinks', zone: 'outside' },
        { id: 3, text: 'unsorted', zone: null },
      ],
      evidence: [],
      traps: ['Mind reading'],
      nextStep: 'Ask for feedback on Friday',
    });
    expect(text).toBe(
      'Thought: They think I messed up\nI control this: my report\nOut of my hands: what my boss thinks\nThinking traps: Mind reading\nNext step: Ask for feedback on Friday',
    );
  });
});

describe('feelings', () => {
  it('cycles body intensity through off', () => {
    expect([cycleIntensity(0), cycleIntensity(3)]).toEqual([1, 0]);
  });

  it('suggests needs from every chosen emotion family without repeats', () => {
    expect(suggestNeeds(['fear', 'sadness'])).toEqual(['Safety', 'Clarity', 'Support', 'Connection', 'Rest']);
    expect(suggestNeeds([])).toEqual([]);
  });

  it('has tiny steps for every need', () => {
    for (const need of needs) expect(tinySteps[need].length).toBeGreaterThanOrEqual(3);
  });

  it('describes only the parts that were filled in', () => {
    const text = describeFeeling({ trigger: '', feelings: ['Anxious'], body: { chest: 3, hands: 0, throat: 1 }, needs: ['Safety'], step: '' });
    expect(text).toBe('Feeling: Anxious\nIn my body: throat (a little), chest (strongly)\nWhat I need: Safety');
  });
});
