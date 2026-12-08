import { describe, expect, it } from 'vitest';
import { inkblotPlates } from '@/data/inkblotPlates';
import { describeInkblotSession, summariseInkblots, toUprightPoint, turn, type InkblotCardRecord } from '@/utils/inkblot';

describe('inkblot plates', () => {
  it('lists the ten plates with colour on II, III and VIII to X', () => {
    expect(inkblotPlates).toHaveLength(10);
    expect(inkblotPlates.filter((plate) => plate.chromatic).map((plate) => plate.roman)).toEqual(['II', 'III', 'VIII', 'IX', 'X']);
  });
});

describe('turn', () => {
  it('wraps around in both directions', () => {
    expect(turn(3, 1)).toBe(0);
    expect(turn(0, -1)).toBe(3);
  });
});

describe('toUprightPoint', () => {
  it('maps the top-left of a turned plate back to the matching upright corner', () => {
    expect(toUprightPoint(0, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(toUprightPoint(0, 0, 1)).toEqual({ x: 0, y: 100 });
    expect(toUprightPoint(0, 0, 2)).toEqual({ x: 100, y: 100 });
    expect(toUprightPoint(0, 0, 3)).toEqual({ x: 100, y: 0 });
  });

  it('leaves the centre where it is', () => {
    for (const rotation of [0, 1, 2, 3] as const) expect(toUprightPoint(50, 50, rotation)).toEqual({ x: 50, y: 50 });
  });
});

const records: InkblotCardRecord[] = [
  { plate: 1, reactionMs: 3000, totalMs: 9000, turns: 0, responses: [{ text: 'a bat', rotation: 0 }] },
  { plate: 2, reactionMs: 9000, totalMs: 15000, turns: 2, responses: [{ text: 'two dancers', point: { x: 30, y: 40 }, rotation: 2 }] },
  { plate: 3, reactionMs: null, totalMs: 6000, turns: 1, responses: [] },
  { plate: 4, reactionMs: 5000, totalMs: 8000, turns: 0, responses: [{ text: 'a giant', rotation: 0 }, { text: 'boots', point: { x: 20, y: 80 }, rotation: 0 }] },
];

describe('summariseInkblots', () => {
  const summary = summariseInkblots(records, inkblotPlates);

  it('totals time and responses and lists passed cards', () => {
    expect(summary.totalMs).toBe(38000);
    expect(summary.responses).toBe(4);
    expect(summary.passed).toEqual([3]);
  });

  it('averages reaction time over answered cards only', () => {
    expect(summary.averageReactionMs).toBeCloseTo(17000 / 3);
    expect(summary.fastest).toEqual({ plate: 1, reactionMs: 3000 });
    expect(summary.slowest).toEqual({ plate: 2, reactionMs: 9000 });
  });

  it('compares colour and grey plates separately', () => {
    expect(summary.colourReactionMs).toBe(9000);
    expect(summary.greyReactionMs).toBe(4000);
  });

  it('counts whole-plate answers and turned cards', () => {
    expect(summary.wholeResponses).toBe(2);
    expect(summary.turnedCards).toBe(2);
  });

  it('handles an empty session', () => {
    const empty = summariseInkblots([], inkblotPlates);
    expect(empty.averageReactionMs).toBeNull();
    expect(empty.slowest).toBeUndefined();
  });
});

describe('describeInkblotSession', () => {
  it('writes one line per card with orientation marks', () => {
    const text = describeInkblotSession(records, inkblotPlates);
    expect(text).toContain('Card I (3.0 s): a bat (whole)');
    expect(text).toContain('Card II (9.0 s): two dancers v');
    expect(text).toContain('Card III: nothing came to mind');
    expect(text).toContain('4 responses in 38 s');
  });
});
