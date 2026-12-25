'use client';

import { useEffect, useState, type DragEvent, type ReactNode } from 'react';
import { Pause, Plus, Timer, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { ToolStep } from '@/components/tools/toolStep';
import { cn } from '@/utils/cn';
import {
  cycleWeight,
  describeUnpacking,
  evidenceBalance,
  thinkingTraps,
  zones,
  type EvidenceItem,
  type ThoughtPiece,
  type Zone,
} from '@/utils/reflection/overthinking';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

const inputClass =
  'h-10 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]';

function AddField({ placeholder, label, onAdd }: { placeholder: string; label: string; onAdd: (text: string) => void }) {
  const { tx } = useLocale();
  const [value, setValue] = useState('');
  return (
    <form
      className='flex gap-2'
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim()) return;
        onAdd(value.trim());
        setValue('');
      }}
    >
      <input value={value} onChange={(event) => setValue(event.target.value)} placeholder={placeholder} maxLength={60} aria-label={label} className={inputClass} />
      <Button type='submit' size='sm' variant='secondary' disabled={!value.trim()} aria-label={`${tx('Add')}: ${label}`}>
        <Plus size={14} />
      </Button>
    </form>
  );
}

function PieceChip({ piece, selected, onSelect, onRemove }: { piece: ThoughtPiece; selected: boolean; onSelect: () => void; onRemove: () => void }) {
  const { tx } = useLocale();
  return (
    <span
      draggable
      onDragStart={(event) => event.dataTransfer.setData('text/plain', String(piece.id))}
      className={cn(
        'inline-flex cursor-grab items-center gap-1 rounded-full border px-3 py-1 text-sm shadow-sm transition active:cursor-grabbing',
        selected
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-surface)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)]/60',
      )}
    >
      <button type='button' onClick={(event) => { event.stopPropagation(); onSelect(); }} aria-pressed={selected}>
        {piece.text}
      </button>
      <button type='button' aria-label={tx('Remove {name}', { name: piece.text })} onClick={(event) => { event.stopPropagation(); onRemove(); }} className='opacity-60 hover:opacity-100'>
        <X size={12} />
      </button>
    </span>
  );
}

const zoneStyles: Record<Zone, string> = {
  outside: 'bg-[var(--color-surface-soft)]/60 border-dashed',
  influence: 'bg-[var(--color-surface)]',
  control: 'bg-[var(--color-primary)]/12 border-[var(--color-primary)]/40',
};

function ControlCircles({
  pieces,
  selectedId,
  onPlace,
  renderChip,
}: {
  pieces: ThoughtPiece[];
  selectedId: number | null;
  onPlace: (zone: Zone, pieceId?: number) => void;
  renderChip: (piece: ThoughtPiece) => ReactNode;
}) {
  const { tx } = useLocale();
  const zoneBox = (zone: (typeof zones)[number], inner?: ReactNode) => {
    const here = pieces.filter((piece) => piece.zone === zone.id);
    return (
      <div
        onClick={(event) => {
          event.stopPropagation();
          onPlace(zone.id);
        }}
        onDragOver={(event: DragEvent) => event.preventDefault()}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          event.stopPropagation();
          onPlace(zone.id, Number(event.dataTransfer.getData('text/plain')));
        }}
        className={cn(
          'space-y-3 rounded-[2rem] border p-4 transition',
          zoneStyles[zone.id],
          selectedId !== null && 'cursor-pointer hover:ring-2 hover:ring-[var(--color-primary)]/40',
        )}
      >
        <div className='flex flex-wrap items-baseline justify-between gap-2'>
          <p className='text-sm font-semibold text-[var(--color-text-strong)]'>{tx(zone.label)}</p>
          {selectedId !== null ? (
            <button
              type='button'
              onClick={(event) => {
                event.stopPropagation();
                onPlace(zone.id);
              }}
              className='rounded-full bg-[var(--color-primary)] px-3 py-0.5 text-xs font-semibold text-[var(--color-surface)]'
            >
              <Tx>Move here</Tx>
            </button>
          ) : (
            <p className='text-xs text-[var(--color-muted)]'>{tx(zone.hint)}</p>
          )}
        </div>
        <div className='flex min-h-8 flex-wrap gap-2'>{here.map(renderChip)}</div>
        {inner}
      </div>
    );
  };

  const [control, influence, outside] = zones;
  return zoneBox(outside, zoneBox(influence, zoneBox(control)));
}

function Balance({ evidence }: { evidence: EvidenceItem[] }) {
  const { tx } = useLocale();
  const { angle, forWeight, againstWeight } = evidenceBalance(evidence);
  const pivot = { x: 160, y: 70 };
  const arm = 120;
  const tilt = (-angle * Math.PI) / 180;
  const ease = 'transform 600ms cubic-bezier(.22,1,.36,1)';
  const pans = [
    { side: -1, weight: forWeight, label: 'Supports it', color: 'var(--color-scale-4)' },
    { side: 1, weight: againstWeight, label: 'Does not fit', color: 'var(--color-scale-1)' },
  ].map((pan) => ({ ...pan, x: pivot.x + pan.side * arm * Math.cos(tilt), y: pivot.y + pan.side * arm * Math.sin(tilt) }));

  return (
    <svg viewBox='0 0 320 180' className='mx-auto w-full max-w-md' role='img' aria-label={tx('Supports: {for}. Does not fit: {against}.', { for: forWeight, against: againstWeight })}>
      <polygon points={`${pivot.x},${pivot.y} 140,170 180,170`} fill='var(--color-muted)' opacity='0.5' />
      <rect
        x={pivot.x - arm - 10}
        y={pivot.y - 4}
        width={(arm + 10) * 2}
        height='8'
        rx='4'
        fill='var(--color-text-strong)'
        opacity='0.75'
        style={{ transform: `rotate(${-angle}deg)`, transformOrigin: `${pivot.x}px ${pivot.y}px`, transition: ease }}
      />
      {pans.map((pan) => (
        <g key={pan.label} style={{ transform: `translate(${pan.x}px, ${pan.y}px)`, transition: ease }}>
          <line x1='0' y1='0' x2='-24' y2='30' stroke='var(--color-muted)' />
          <line x1='0' y1='0' x2='24' y2='30' stroke='var(--color-muted)' />
          <path d='M -30 30 Q 0 52 30 30 Z' fill={pan.color} opacity='0.9' />
          <text y='43' textAnchor='middle' fontSize='14' fontWeight='700' fill='white'>{pan.weight}</text>
          <text y='-14' textAnchor='middle' fontSize='12' fill='var(--color-muted)'>{tx(pan.label)}</text>
        </g>
      ))}
    </svg>
  );
}

function WorryWindow({ count }: { count: number }) {
  const { tx } = useLocale();
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const running = secondsLeft !== null && secondsLeft > 0;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSecondsLeft((left) => (left === null ? null : Math.max(0, left - 1))), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const start = (minutes: number) => {
    setTotal(minutes * 60);
    setSecondsLeft(minutes * 60);
  };

  const progress = total && secondsLeft !== null ? 1 - secondsLeft / total : 0;
  const circumference = 2 * Math.PI * 34;

  return (
    <div className='space-y-3 rounded-[1.4rem] border border-dashed border-[var(--color-border)] p-4'>
      <p className='text-sm text-[var(--color-muted)]'>
        {count
          ? tx('Pieces out of your hands: {count}. Instead of fighting the worry all day, give it a set window, then stop.', { count })
          : tx('Anything left out of your hands can get a set worry window instead of the whole day.')}
      </p>
      {secondsLeft === null ? (
        <div className='flex flex-wrap gap-2'>
          {[5, 10, 15].map((minutes) => (
            <Button key={minutes} size='sm' variant='secondary' onClick={() => start(minutes)}>
              <Timer size={14} />
              {tx('Start a {count} min window', { count: minutes })}
            </Button>
          ))}
        </div>
      ) : (
        <div className='flex items-center gap-4'>
          <svg viewBox='0 0 80 80' className='h-20 w-20 -rotate-90'>
            <circle cx='40' cy='40' r='34' fill='none' stroke='var(--color-border)' strokeWidth='6' />
            <circle
              cx='40'
              cy='40'
              r='34'
              fill='none'
              stroke='var(--color-primary)'
              strokeWidth='6'
              strokeLinecap='round'
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className='space-y-2'>
            <p className='font-heading text-3xl tabular-nums text-[var(--color-text-strong)]'>
              {secondsLeft === 0 ? tx('Time is up') : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}
            </p>
            <p className='text-sm text-[var(--color-muted)]'>
              {secondsLeft === 0 ? tx('Close the worry here. If it comes back later, note it for tomorrow’s window.') : tx('Worry on purpose. Write, pace, think it through.')}
            </p>
            <Button size='sm' variant='secondary' onClick={() => setSecondsLeft(null)}>
              <Pause size={14} />
              {secondsLeft === 0 ? tx('Done') : tx('Stop early')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function OverthinkingTool() {
  const { tx } = useLocale();
  const [thought, setThought] = useState('');
  const [pieces, setPieces] = useState<ThoughtPiece[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [traps, setTraps] = useState<string[]>([]);
  const [nextStep, setNextStep] = useState('');

  const unsorted = pieces.filter((piece) => piece.zone === null);
  const controllable = pieces.filter((piece) => piece.zone === 'control');
  const outside = pieces.filter((piece) => piece.zone === 'outside');
  const balance = evidenceBalance(evidence);

  const place = (zone: Zone, pieceId = selectedId ?? undefined) => {
    if (pieceId === undefined || Number.isNaN(pieceId)) return;
    setPieces((prev) => prev.map((piece) => (piece.id === pieceId ? { ...piece, zone } : piece)));
    setSelectedId(null);
  };

  const chip = (piece: ThoughtPiece) => (
    <PieceChip
      key={piece.id}
      piece={piece}
      selected={selectedId === piece.id}
      onSelect={() => setSelectedId((current) => (current === piece.id ? null : piece.id))}
      onRemove={() => setPieces((prev) => prev.filter((item) => item.id !== piece.id))}
    />
  );

  const addEvidence = (side: EvidenceItem['side']) => (text: string) =>
    setEvidence((prev) => [...prev, { id: Date.now(), text, side, weight: 2 }]);

  const verdict =
    !evidence.length
      ? 'Add what supports the thought and what does not. Tap an item to make it weigh more or less.'
      : balance.lean === 'even'
        ? 'The evidence is evenly split. The thought is a possibility, not a certainty.'
        : balance.lean === 'for'
          ? 'More of the evidence supports the thought. That makes it worth acting on, not worth looping on.'
          : 'More of the evidence does not fit the thought. It may be louder than it is true.';

  return (
    <div className='space-y-4'>
      <ToolStep number={1} title={tx('Catch the thought')} hint={tx('Write it exactly as it sounds in your head.')}>
        <input
          value={thought}
          onChange={(event) => setThought(event.target.value)}
          placeholder={tx('They went quiet after my message, so they must be annoyed with me.')}
          maxLength={200}
          aria-label={tx('The looping thought')}
          className={cn(inputClass, 'h-12 text-base')}
        />
      </ToolStep>

      <ToolStep number={2} title={tx('Sort the pieces')} hint={tx('Break the situation into parts. Then tap a piece and tap a circle, or drag it there.')}>
        <AddField placeholder={tx('Their reply, my tone, the deadline…')} label={tx('A piece of the situation')} onAdd={(text) => setPieces((prev) => [...prev, { id: Date.now(), text, zone: null }])} />
        {unsorted.length ? (
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-xs uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>Not sorted yet</Tx></span>
            {unsorted.map(chip)}
          </div>
        ) : null}
        <ControlCircles pieces={pieces} selectedId={selectedId} onPlace={place} renderChip={chip} />
      </ToolStep>

      <ToolStep number={3} title={tx('Weigh it')} hint={tx('Facts only. A heavier item counts for more; tap one to change its weight.')}>
        <Balance evidence={evidence} />
        <p className='text-center text-sm text-[var(--color-muted)]'>{tx(verdict)}</p>
        <div className='grid gap-4 md:grid-cols-2'>
          {(['for', 'against'] as const).map((side) => (
            <div key={side} className='space-y-2'>
              <p className='text-sm font-semibold text-[var(--color-text-strong)]'>{side === 'for' ? tx('Supports the thought') : tx('Does not fit the thought')}</p>
              <AddField
                placeholder={side === 'for' ? tx('They usually reply within an hour') : tx('They said they had a busy week')}
                label={side === 'for' ? tx('Evidence that supports it') : tx('Evidence that does not fit')}
                onAdd={addEvidence(side)}
              />
              <div className='flex flex-wrap gap-2'>
                {evidence.filter((item) => item.side === side).map((item) => (
                  <span key={item.id} className='inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-sm'>
                    <button
                      type='button'
                      className='inline-flex items-center gap-2'
                      onClick={() => setEvidence((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, weight: cycleWeight(entry.weight) } : entry)))}
                      aria-label={tx('{text}, weight {weight} of 3. Change weight.', { text: item.text, weight: item.weight })}
                    >
                      {item.text}
                      <span className='flex gap-0.5' aria-hidden>
                        {[1, 2, 3].map((dot) => (
                          <span key={dot} className={cn('h-1.5 w-1.5 rounded-full', dot <= item.weight ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-border)]')} />
                        ))}
                      </span>
                    </button>
                    <button type='button' aria-label={tx('Remove {name}', { name: item.text })} onClick={() => setEvidence((prev) => prev.filter((entry) => entry.id !== item.id))} className='opacity-60 hover:opacity-100'>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ToolStep>

      <ToolStep number={4} title={tx('Spot the trap')} hint={tx('Tap any pattern you recognise in the thought.')}>
        <div className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
          {thinkingTraps.map((trap) => {
            const active = traps.includes(trap.label);
            return (
              <button
                key={trap.label}
                type='button'
                aria-pressed={active}
                onClick={() => setTraps((prev) => (active ? prev.filter((item) => item !== trap.label) : [...prev, trap.label]))}
                className={cn(
                  'rounded-[1.1rem] border p-3 text-start transition',
                  active ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
                )}
              >
                <span className='block text-sm font-semibold text-[var(--color-text-strong)]'>{tx(trap.label)}</span>
                <span className='block text-xs text-[var(--color-muted)]'>{tx(trap.example)}</span>
              </button>
            );
          })}
        </div>
      </ToolStep>

      <ToolStep number={5} title={tx('Act or park it')} hint={tx('Do one thing about what you control. Give the rest a window.')}>
        {controllable.length ? (
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-sm text-[var(--color-muted)]'><Tx>Start from:</Tx></span>
            {controllable.map((piece) => (
              <button
                key={piece.id}
                type='button'
                onClick={() => setNextStep((current) => current || `${piece.text}: `)}
                className='rounded-full border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/10 px-3 py-1 text-sm text-[var(--color-text)] hover:bg-[var(--color-primary)]/20'
              >
                {piece.text}
              </button>
            ))}
          </div>
        ) : null}
        <input value={nextStep} onChange={(event) => setNextStep(event.target.value)} placeholder={tx('Send a short check-in message tonight')} maxLength={160} aria-label={tx('Your next step')} className={inputClass} />
        <WorryWindow count={outside.length} />
        <SaveToThoughtsButton
          toolId='overthinking-unpacker'
          title={tx('Unpacking a looping thought')}
          content={describeUnpacking({ thought, pieces, evidence, traps, nextStep }, tx)}
          tags={['overthinking']}
          disabled={!thought.trim()}
        />
      </ToolStep>
    </div>
  );
}
