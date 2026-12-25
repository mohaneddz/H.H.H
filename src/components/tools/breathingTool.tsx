'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipGroup } from '@/components/tools/chipGroup';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { useLocale } from '@/i18n/useLocale';
import { breathingPatterns, cycleSeconds, phaseAt } from '@/utils/wellbeing/breathing';

const phaseLabels = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out' } as const;
const tickMs = 100;

export function BreathingTool() {
  const { tx } = useLocale();
  const [patternId, setPatternId] = useState(breathingPatterns[0].id);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const pattern = breathingPatterns.find((item) => item.id === patternId) ?? breathingPatterns[0];
  const phase = phaseAt(pattern, elapsed / 1000);
  const rounds = Math.floor(elapsed / 1000 / cycleSeconds(pattern));

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      setElapsed((value) => value + (now - last));
      last = now;
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [running]);

  // The circle grows on the in-breath, stays through a hold and shrinks on the out-breath.
  const previous = pattern.phases[(phase.index + pattern.phases.length - 1) % pattern.phases.length];
  const expanded = phase.kind === 'in' || (phase.kind === 'hold' && previous.kind === 'in');
  const active = running || elapsed > 0;

  const reset = () => {
    setRunning(false);
    setElapsed(0);
  };

  return (
    <Card className='space-y-6 p-5 sm:p-6'>
      <ChipGroup
        multiple={false}
        label={tx('Breathing pattern')}
        options={breathingPatterns.map((item) => tx(item.label))}
        selected={[tx(pattern.label)]}
        onToggle={(label) => {
          setPatternId(breathingPatterns.find((item) => tx(item.label) === label)?.id ?? patternId);
          reset();
        }}
      />
      <p className='text-sm text-[var(--color-muted)]'>{tx(pattern.note)}</p>

      <div className='relative mx-auto grid h-64 w-64 place-items-center'>
        <div
          aria-hidden
          className='absolute inset-0 rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/15 motion-reduce:!scale-100 motion-reduce:!transition-none'
          style={{ transform: `scale(${active && expanded ? 1 : 0.55})`, transition: `transform ${active ? phase.seconds : 0.4}s ease-in-out` }}
        />
        <div className='relative text-center' aria-live='polite'>
          <p className='font-heading text-3xl text-[var(--color-text-strong)]'>{active ? tx(phaseLabels[phase.kind]) : tx('Ready when you are')}</p>
          {active ? <p aria-hidden className='font-heading text-5xl tabular-nums text-[var(--color-primary)]'>{phase.remaining}</p> : null}
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-center gap-2'>
        <Button onClick={() => setRunning(!running)}>
          {running ? <Pause size={14} /> : <Play size={14} />}
          {running ? tx('Pause') : elapsed ? tx('Continue') : tx('Start')}
        </Button>
        <Button variant='secondary' onClick={reset} disabled={!elapsed}>
          <RotateCcw size={14} />
          {tx('Start over')}
        </Button>
        <span className='text-sm text-[var(--color-muted)]'>{tx('Rounds completed: {count}', { count: rounds })}</span>
      </div>

      {rounds > 0 && !running ? (
        <SaveToThoughtsButton
          toolId='breathing-pacer'
          title={tx('Breathing: {name}', { name: tx(pattern.label) })}
          content={tx('Rounds completed: {count}', { count: rounds })}
          tags={['breathing']}
        />
      ) : null}
    </Card>
  );
}
