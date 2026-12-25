export interface BreathingPattern {
  id: string;
  label: string;
  note: string;
  phases: Array<{ kind: 'in' | 'hold' | 'out'; seconds: number }>;
}

export const breathingPatterns: BreathingPattern[] = [
  {
    id: 'box',
    label: 'Box breathing',
    note: 'Even counts. Good before something demanding.',
    phases: [{ kind: 'in', seconds: 4 }, { kind: 'hold', seconds: 4 }, { kind: 'out', seconds: 4 }, { kind: 'hold', seconds: 4 }],
  },
  {
    id: 'long-exhale',
    label: 'Long exhale',
    note: 'Breathe out longer than in to slow things down.',
    phases: [{ kind: 'in', seconds: 4 }, { kind: 'out', seconds: 6 }],
  },
  {
    id: 'four-seven-eight',
    label: '4-7-8',
    note: 'Often used to wind down before sleep.',
    phases: [{ kind: 'in', seconds: 4 }, { kind: 'hold', seconds: 7 }, { kind: 'out', seconds: 8 }],
  },
];

export const cycleSeconds = (pattern: BreathingPattern) => pattern.phases.reduce((total, phase) => total + phase.seconds, 0);

/** Which phase a given moment falls in, and how long is left of it. */
export function phaseAt(pattern: BreathingPattern, elapsedSeconds: number) {
  let offset = elapsedSeconds % cycleSeconds(pattern);
  for (const [index, phase] of pattern.phases.entries()) {
    if (offset < phase.seconds) return { index, ...phase, remaining: Math.ceil(phase.seconds - offset) };
    offset -= phase.seconds;
  }
  const first = pattern.phases[0];
  return { index: 0, ...first, remaining: first.seconds };
}
