'use client';

import { ConflictTool } from '@/components/tools/conflictTool';
import { DecisionHelperTool } from '@/components/tools/decisionHelperTool';
import { EmotionWheelTool } from '@/components/tools/emotionWheelTool';
import { EnergyDrainFinderTool } from '@/components/tools/energyDrainFinderTool';
import { FeelingMapTool } from '@/components/tools/feelingMapTool';
import { HabitLoopTool } from '@/components/tools/habitLoopTool';
import { InkblotTool } from '@/components/tools/inkblotTool';
import { OverthinkingTool } from '@/components/tools/overthinkingTool';
import { ValuesSorterTool } from '@/components/tools/valuesSorterTool';
import { BreathingTool } from '@/components/tools/breathingTool';
import { GoodThingsTool } from '@/components/tools/goodThingsTool';
import { GroundingTool } from '@/components/tools/groundingTool';
import type { ReflectionTool } from '@/data/reflectionTools';

const tools: Record<string, () => React.JSX.Element> = {
  'emotion-wheel': EmotionWheelTool,
  'breathing-pacer': BreathingTool,
  grounding: GroundingTool,
  'three-good-things': GoodThingsTool,
  'values-sorter': ValuesSorterTool,
  'decision-helper': DecisionHelperTool,
  'energy-drain-finder': EnergyDrainFinderTool,
  'inkblot-reflection': InkblotTool,
  'overthinking-unpacker': OverthinkingTool,
  'why-feel-this': FeelingMapTool,
  'conflict-reflection': ConflictTool,
  'habit-loop-analyzer': HabitLoopTool,
};

export function ToolRenderer({ tool }: { tool: ReflectionTool }) {
  const Tool = tools[tool.id];
  return Tool ? <Tool /> : null;
}
