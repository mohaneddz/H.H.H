'use client';

import { useState } from 'react';
import { Repeat } from 'lucide-react';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { ToolStep } from '@/components/tools/toolStep';
import { cn } from '@/utils/cn';
import {
  buildPlan,
  cueOptions,
  describeHabitLoop,
  loopProgress,
  rewardOptions,
  suggestRoutines,
  type LoopNode,
} from '@/utils/reflection/habits';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

const inputClass =
  'h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]';

const center = { x: 170, y: 160 };
const radius = 108;
const nodeRadius = 50;

/** Cue at the top, then clockwise to routine and reward. */
const nodeAngles: Record<LoopNode, number> = { cue: -90, routine: 30, reward: 150 };
const nodeTitles: Record<LoopNode, string> = { cue: 'Cue', routine: 'Routine', reward: 'Reward' };

function pointAt(angle: number, distance = radius) {
  const radians = (angle * Math.PI) / 180;
  return { x: center.x + distance * Math.cos(radians), y: center.y + distance * Math.sin(radians) };
}

/** Clockwise arc between two nodes, trimmed so it starts and ends outside the node circles. */
function arcBetween(from: number, to: number) {
  const trim = 32;
  const start = pointAt(from + trim);
  const end = pointAt(to - trim);
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  const { tx } = useLocale();
  return (
    <button
      type='button'
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-sm transition',
        active ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-surface)]' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
      )}
    >
      {tx(label)}
    </button>
  );
}

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
}

function LoopDiagram({
  active,
  filled,
  values,
  swapped,
  oldRoutine,
  onSelect,
}: {
  active: LoopNode;
  filled: Record<LoopNode, boolean>;
  values: Record<LoopNode, string>;
  swapped: boolean;
  oldRoutine: string;
  onSelect: (node: LoopNode) => void;
}) {
  const { tx } = useLocale();
  const order: LoopNode[] = ['cue', 'routine', 'reward'];
  return (
    <svg viewBox='0 0 340 320' className='mx-auto w-full max-w-sm' role='group' aria-label={tx('Habit loop')}>
      <defs>
        <marker id='loopArrow' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'>
          <path d='M 0 0 L 10 5 L 0 10 z' fill='var(--color-muted)' />
        </marker>
      </defs>
      {order.map((node, index) => {
        const next = order[(index + 1) % order.length];
        const to = nodeAngles[next] < nodeAngles[node] ? nodeAngles[next] + 360 : nodeAngles[next];
        return <path key={node} d={arcBetween(nodeAngles[node], to)} fill='none' stroke='var(--color-muted)' strokeWidth='2' strokeDasharray='4 5' markerEnd='url(#loopArrow)' />;
      })}
      {order.map((node) => {
        const point = pointAt(nodeAngles[node]);
        const isSwappedRoutine = node === 'routine' && swapped;
        const fill = isSwappedRoutine ? 'var(--color-accent)' : filled[node] ? 'var(--color-primary)' : 'var(--color-surface)';
        return (
          <g
            key={node}
            role='button'
            tabIndex={0}
            aria-label={tx('{node}: {value}. Edit.', { node: tx(nodeTitles[node]), value: values[node] || tx('not set') })}
            aria-pressed={active === node}
            onClick={() => onSelect(node)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(node);
              }
            }}
            className='cursor-pointer outline-none'
          >
            <circle
              cx={point.x}
              cy={point.y}
              r={nodeRadius}
              fill={fill}
              fillOpacity={filled[node] || isSwappedRoutine ? 0.9 : 1}
              stroke={active === node ? 'var(--color-text-strong)' : 'var(--color-border)'}
              strokeWidth={active === node ? 3 : 1.5}
              style={{ transition: 'fill 300ms' }}
            />
            <foreignObject x={point.x - nodeRadius + 6} y={point.y - nodeRadius + 8} width={(nodeRadius - 6) * 2} height={(nodeRadius - 8) * 2}>
              <div
                className={cn(
                  'flex h-full flex-col items-center justify-center text-center leading-tight',
                  filled[node] || isSwappedRoutine ? 'text-[var(--color-surface)]' : 'text-[var(--color-muted)]',
                )}
              >
                <span className='text-[0.6rem] font-bold uppercase tracking-[0.14em]'>{tx(nodeTitles[node])}</span>
                {isSwappedRoutine && oldRoutine ? <span className='line-clamp-1 text-[0.6rem] line-through opacity-80'>{oldRoutine}</span> : null}
                <span className='line-clamp-3 text-[0.7rem] font-semibold'>{values[node] || tx('Tap to set')}</span>
              </div>
            </foreignObject>
          </g>
        );
      })}
    </svg>
  );
}

export function HabitLoopTool() {
  const { tx } = useLocale();
  const [active, setActive] = useState<LoopNode>('routine');
  const [habit, setHabit] = useState('');
  const [cues, setCues] = useState<string[]>([]);
  const [cueDetail, setCueDetail] = useState('');
  const [rewards, setRewards] = useState<string[]>([]);
  const [newRoutine, setNewRoutine] = useState('');
  const [customPlan, setCustomPlan] = useState<string | null>(null);

  const filled = loopProgress({ cues, habit, rewards });
  const suggestions = suggestRoutines(rewards);
  const cueText = cueDetail.trim() || cues[0] || '';
  const plan = customPlan ?? buildPlan(tx(cueText), tx(newRoutine), tx);
  const loopDone = filled.cue && filled.routine && filled.reward;

  const values: Record<LoopNode, string> = {
    cue: cueDetail.trim() || cues.map((item) => tx(item)).join(', '),
    routine: tx(newRoutine.trim()) || habit.trim(),
    reward: rewards.map((item) => tx(item)).join(', '),
  };

  return (
    <div className='space-y-4'>
      <ToolStep number={1} title={tx('Map the loop')} hint={tx('Tap each circle to fill it in. Start with the habit itself.')}>
        <div className='grid items-start gap-5 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]'>
          <LoopDiagram active={active} filled={filled} values={values} swapped={Boolean(newRoutine.trim())} oldRoutine={habit.trim()} onSelect={setActive} />

          <div className='space-y-3 rounded-[1.2rem] bg-[var(--color-surface-soft)] p-4'>
            {active === 'routine' ? (
              <>
                <p className='text-sm font-semibold text-[var(--color-text-strong)]'><Tx>The routine: what do you actually do?</Tx></p>
                <input value={habit} onChange={(event) => setHabit(event.target.value)} placeholder={tx('Scroll my phone in bed')} maxLength={80} aria-label={tx('The habit')} className={inputClass} />
                <p className='text-sm text-[var(--color-muted)]'><Tx>Next, tap the cue at the top: what sets it off?</Tx></p>
              </>
            ) : null}
            {active === 'cue' ? (
              <>
                <p className='text-sm font-semibold text-[var(--color-text-strong)]'><Tx>The cue: what usually sets it off?</Tx></p>
                <div className='flex flex-wrap gap-2'>
                  {cueOptions.map((option) => (
                    <Chip key={option} label={option} active={cues.includes(option)} onClick={() => setCues((prev) => toggle(prev, option))} />
                  ))}
                </div>
                <input value={cueDetail} onChange={(event) => setCueDetail(event.target.value)} placeholder={tx('Exactly when and where: I get into bed')} maxLength={80} aria-label={tx('The cue, precisely')} className={inputClass} />
              </>
            ) : null}
            {active === 'reward' ? (
              <>
                <p className='text-sm font-semibold text-[var(--color-text-strong)]'><Tx>The reward: what does it give you?</Tx></p>
                <div className='flex flex-wrap gap-2'>
                  {rewardOptions.map((option) => (
                    <Chip key={option} label={option} active={rewards.includes(option)} onClick={() => setRewards((prev) => toggle(prev, option))} />
                  ))}
                </div>
                <p className='text-sm text-[var(--color-muted)]'><Tx>The reward is real. The new routine has to give you something similar, or the old one wins.</Tx></p>
              </>
            ) : null}
            <div className='flex gap-2 pt-1'>
              {(['cue', 'routine', 'reward'] as const).map((node) => (
                <button
                  key={node}
                  type='button'
                  onClick={() => setActive(node)}
                  className={cn('h-2 flex-1 rounded-full transition', filled[node] ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]', active === node && 'ring-2 ring-[var(--color-primary)]/40')}
                  aria-label={tx('Go to {node}', { node: tx(nodeTitles[node]) })}
                />
              ))}
            </div>
          </div>
        </div>
      </ToolStep>

      <ToolStep
        number={2}
        title={tx('Swap the routine')}
        hint={rewards.length ? tx('Keep the cue and the reward; change only the middle. These give a similar reward.') : tx('Pick the reward first, and ideas that give the same thing will appear here.')}
      >
        {suggestions.length ? (
          <div className='grid gap-2 sm:grid-cols-2'>
            {suggestions.map((idea) => (
              <button
                key={idea}
                type='button'
                aria-pressed={newRoutine === idea}
                onClick={() => {
                  setNewRoutine(newRoutine === idea ? '' : idea);
                  setCustomPlan(null);
                }}
                className={cn(
                  'flex items-center gap-2 rounded-[1.1rem] border p-3 text-start text-sm transition',
                  newRoutine === idea ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/15 font-semibold' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-accent)]/60',
                )}
              >
                <Repeat size={14} className='flex-none text-[var(--color-accent)]' />
                {tx(idea)}
              </button>
            ))}
          </div>
        ) : null}
        <input
          value={suggestions.includes(newRoutine) ? '' : newRoutine}
          onChange={(event) => {
            setNewRoutine(event.target.value);
            setCustomPlan(null);
          }}
          placeholder={tx('Or your own replacement')}
          maxLength={100}
          aria-label={tx('Your own replacement routine')}
          className={inputClass}
        />
      </ToolStep>

      <ToolStep number={3} title={tx('Make it a plan')} hint={tx('"When [cue], I will [new routine]." Plans written this way are far more likely to happen.')}>
        {loopDone && newRoutine.trim() ? (
          <input value={plan} onChange={(event) => setCustomPlan(event.target.value)} aria-label={tx('Your plan')} className={cn(inputClass, 'h-auto py-3 font-heading text-lg')} />
        ) : (
          <p className='text-sm text-[var(--color-muted)]'><Tx>Fill in the cue, routine and reward, then pick a replacement, and the plan writes itself.</Tx></p>
        )}
        <SaveToThoughtsButton
          toolId='habit-loop-analyzer'
          title={habit.trim() ? tx('Reworking a habit: {habit}', { habit: habit.trim() }) : tx('Reworking a habit')}
          content={describeHabitLoop({ habit, cues, cueDetail, rewards, newRoutine, plan }, tx)}
          tags={['habits']}
          disabled={!habit.trim()}
        />
      </ToolStep>
    </div>
  );
}
