export interface InkblotPlate {
  number: number;
  roman: string;
  src: string;
  width: number;
  height: number;
  /** Plates II and III add red to the black ink; VIII to X are fully coloured. */
  chromatic: boolean;
}

const sizes: Array<[number, number]> = [
  [736, 482], [690, 493], [805, 553], [794, 536], [760, 555],
  [772, 570], [800, 547], [773, 673], [754, 699], [890, 711],
];

const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const chromaticPlates = new Set([2, 3, 8, 9, 10]);

export const inkblotPlates: InkblotPlate[] = sizes.map(([width, height], index) => ({
  number: index + 1,
  roman: romans[index],
  src: `/inkblots/plate${String(index + 1).padStart(2, '0')}.jpg`,
  width,
  height,
  chromatic: chromaticPlates.has(index + 1),
}));

export const inkblotCredit =
  'Plates by Hermann Rorschach, Psychodiagnostik (1921). Public domain; scans via Wikimedia Commons.';
