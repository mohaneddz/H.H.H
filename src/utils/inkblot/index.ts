import { english, type Translate } from '@/i18n/translate';

import type { InkblotPlate } from '@/data/inkblotPlates';
import { formatDuration } from '@/utils/timing';

/** Quarter turns clockwise from upright: 0, 1, 2 or 3. */
export type Rotation = 0 | 1 | 2 | 3;

export interface InkblotResponse {
  text: string;
  /** Where on the plate it was seen, as 0–100 percentages of the upright image. Absent when the whole plate was meant. */
  point?: { x: number; y: number };
  rotation: Rotation;
}

export interface InkblotCardRecord {
  plate: number;
  /** Visible time until the first thing was typed or marked; null when the card was passed with no response. */
  reactionMs: number | null;
  totalMs: number;
  turns: number;
  responses: InkblotResponse[];
}

/** The examiner's shorthand for which way up a card was held: ∧ upright, > right, v upside down, < left. */
export const orientationMarks = ['∧', '>', 'v', '<'] as const;

export function turn(rotation: Rotation, direction: 1 | -1): Rotation {
  return (((rotation + direction) % 4) + 4) % 4 as Rotation;
}

/** Maps a tap on the turned plate back to a position on the upright plate. */
export function toUprightPoint(x: number, y: number, rotation: Rotation): { x: number; y: number } {
  switch (rotation) {
    case 1:
      return { x: y, y: 100 - x };
    case 2:
      return { x: 100 - x, y: 100 - y };
    case 3:
      return { x: 100 - y, y: x };
    default:
      return { x, y };
  }
}

function average(values: number[]): number | null {
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
}

export interface InkblotSummary {
  totalMs: number;
  responses: number;
  passed: number[];
  averageReactionMs: number | null;
  slowest?: { plate: number; reactionMs: number };
  fastest?: { plate: number; reactionMs: number };
  colourReactionMs: number | null;
  greyReactionMs: number | null;
  wholeResponses: number;
  turnedCards: number;
}

export function summariseInkblots(records: InkblotCardRecord[], plates: InkblotPlate[]): InkblotSummary {
  const answered = records.filter((record): record is InkblotCardRecord & { reactionMs: number } => record.reactionMs !== null);
  const byReaction = [...answered].sort((left, right) => left.reactionMs - right.reactionMs);
  const isChromatic = (plate: number) => plates.find((item) => item.number === plate)?.chromatic ?? false;
  const responses = records.flatMap((record) => record.responses);

  return {
    totalMs: records.reduce((total, record) => total + record.totalMs, 0),
    responses: responses.length,
    passed: records.filter((record) => record.reactionMs === null).map((record) => record.plate),
    averageReactionMs: average(answered.map((record) => record.reactionMs)),
    fastest: byReaction[0] && { plate: byReaction[0].plate, reactionMs: byReaction[0].reactionMs },
    slowest: byReaction.at(-1) && { plate: byReaction.at(-1)!.plate, reactionMs: byReaction.at(-1)!.reactionMs },
    colourReactionMs: average(answered.filter((record) => isChromatic(record.plate)).map((record) => record.reactionMs)),
    greyReactionMs: average(answered.filter((record) => !isChromatic(record.plate)).map((record) => record.reactionMs)),
    wholeResponses: responses.filter((response) => !response.point).length,
    turnedCards: records.filter((record) => record.turns > 0).length,
  };
}

export function describeInkblotSession(records: InkblotCardRecord[], plates: InkblotPlate[], tx: Translate = english): string {
  const summary = summariseInkblots(records, plates);
  const roman = (plate: number) => plates.find((item) => item.number === plate)?.roman ?? String(plate);

  const lines = records.map((record) => {
    const head = tx('Card {card}', { card: roman(record.plate) });
    if (!record.responses.length) return tx('{head}: nothing came to mind', { head });
    const seen = record.responses
      .map((response) => `${response.text}${response.point ? '' : ` (${tx('whole')})`}${response.rotation ? ` ${orientationMarks[response.rotation]}` : ''}`)
      .join('; ');
    return `${head} (${formatDuration(record.reactionMs ?? 0)}): ${seen}`;
  });

  lines.push('', tx('{count} responses in {time}', { count: summary.responses, time: formatDuration(summary.totalMs) }));
  if (summary.averageReactionMs !== null) {
    lines.push(tx('Average time to first response: {time}', { time: formatDuration(summary.averageReactionMs) }));
  }
  return lines.join('\n');
}
