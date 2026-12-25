'use client';

import { useState } from 'react';
import { ArrowLeftRight, Plus, TriangleAlert, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { ToolStep } from '@/components/tools/toolStep';
import { cn } from '@/utils/cn';
import { needs } from '@/utils/reflection/feelings';
import {
  buildOpeningLine,
  commonNeeds,
  conflictFeelings,
  describeConflictAfter,
  describeConflictBefore,
  findBlameWords,
  heatAdvice,
  landedFeelings,
  repairMoves,
  type ConflictMoment,
  type Heat,
} from '@/utils/reflection/conflict';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

const inputClass =
  'h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]';

const heatColors: Record<Heat, string> = {
  calm: 'var(--color-scale-1)',
  tense: 'var(--color-scale-3)',
  heated: 'var(--color-scale-5)',
};

function Pill({ label, active, onClick, tone = 'primary' }: { label: string; active: boolean; onClick: () => void; tone?: 'primary' | 'accent' }) {
  const { tx } = useLocale();
  return (
    <button
      type='button'
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1 text-sm transition',
        active
          ? tone === 'primary'
            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-surface)]'
            : 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-surface)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
      )}
    >
      {tx(label)}
    </button>
  );
}

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
}

function BeforeConversation() {
  const { tx } = useLocale();
  const [seat, setSeat] = useState<'me' | 'them'>('me');
  const [myNeeds, setMyNeeds] = useState<string[]>([]);
  const [theirNeeds, setTheirNeeds] = useState<string[]>([]);
  const [theirView, setTheirView] = useState('');
  const [heat, setHeat] = useState(5);
  const [situation, setSituation] = useState('');
  const [feeling, setFeeling] = useState('');
  const [need, setNeed] = useState('');
  const [request, setRequest] = useState('');
  const [boundary, setBoundary] = useState('');

  const shared = commonNeeds(myNeeds, theirNeeds);
  const opening = buildOpeningLine({ situation, feeling, need, request }, tx);
  const blame = findBlameWords(`${situation} ${request}`);
  const seatNeeds = seat === 'me' ? myNeeds : theirNeeds;
  const setSeatNeeds = seat === 'me' ? setMyNeeds : setTheirNeeds;

  return (
    <div className='space-y-4'>
      <ToolStep number={1} title={tx('Take both seats')} hint={tx('Pick what you need, then swap seats and pick what they might need.')}>
        <div className='grid gap-3 md:grid-cols-[1fr_auto_1fr]'>
          {(['me', 'them'] as const).map((side, index) => (
            <div key={side} className='contents'>
              {index === 1 ? (
                <div className='flex flex-col items-center justify-center gap-2 rounded-[1.4rem] border border-dashed border-[var(--color-primary)]/50 p-3 text-center md:w-44'>
                  <p className='text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>Common ground</Tx></p>
                  {shared.length ? (
                    shared.map((item) => (
                      <span key={item} className='rounded-full bg-[var(--color-primary)]/15 px-3 py-1 text-sm font-semibold text-[var(--color-text-strong)]'>
                        {tx(item)}
                      </span>
                    ))
                  ) : (
                    <p className='text-xs text-[var(--color-muted)]'><Tx>Needs you both share show up here. Start the talk from them.</Tx></p>
                  )}
                </div>
              ) : null}
              <button
                type='button'
                onClick={() => setSeat(side)}
                aria-pressed={seat === side}
                className={cn(
                  'space-y-2 rounded-[1.4rem] border p-4 text-start transition',
                  seat === side ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/8 shadow-sm' : 'border-[var(--color-border)] opacity-70 hover:opacity-100',
                )}
              >
                <p className='font-heading text-xl text-[var(--color-text-strong)]'>{side === 'me' ? tx('My seat') : tx('Their seat')}</p>
                <p className='text-sm text-[var(--color-muted)]'>
                  {(side === 'me' ? myNeeds : theirNeeds).map((item) => tx(item)).join(', ') || tx(seat === side ? 'Pick below' : 'Tap to sit here')}
                </p>
              </button>
            </div>
          ))}
        </div>

        <div className='space-y-3 rounded-[1.2rem] bg-[var(--color-surface-soft)] p-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-sm font-semibold text-[var(--color-text-strong)]'>
              {seat === 'me' ? tx('What do you need from this?') : tx('What might they need from it?')}
            </p>
            <Button size='sm' variant='secondary' onClick={() => setSeat(seat === 'me' ? 'them' : 'me')}>
              <ArrowLeftRight size={14} />
              <Tx>Swap seats</Tx>
            </Button>
          </div>
          <div className='flex flex-wrap gap-2'>
            {needs.map((item) => (
              <Pill key={item} label={item} active={seatNeeds.includes(item)} onClick={() => setSeatNeeds((prev) => toggle(prev, item))} />
            ))}
          </div>
          {seat === 'them' ? (
            <input
              value={theirView}
              onChange={(event) => setTheirView(event.target.value)}
              placeholder={tx('Their side in one sentence, the way they would say it')}
              maxLength={200}
              aria-label={tx('Their side, in their words')}
              className={inputClass}
            />
          ) : null}
        </div>
      </ToolStep>

      <ToolStep number={2} title={tx('Check the heat')} hint={tx('How heated does this feel right now?')}>
        <input
          type='range'
          min={1}
          max={10}
          value={heat}
          onChange={(event) => setHeat(Number(event.target.value))}
          aria-label={tx('How heated it feels, 1 to 10')}
          className='w-full accent-[var(--color-primary)]'
          style={{ accentColor: heat >= 8 ? 'var(--color-scale-5)' : heat >= 6 ? 'var(--color-scale-3)' : 'var(--color-scale-1)' }}
        />
        <div className='flex items-baseline justify-between gap-4'>
          <p className='text-sm text-[var(--color-muted)]'>{tx(heatAdvice(heat))}</p>
          <p className='font-heading text-3xl tabular-nums text-[var(--color-text-strong)]'>{heat}</p>
        </div>
      </ToolStep>

      <ToolStep number={3} title={tx('Build your opening line')} hint={tx('Describe what happened, not who they are. The sentence writes itself below.')}>
        <div className='grid gap-3 md:grid-cols-2'>
          <input value={situation} onChange={(event) => setSituation(event.target.value)} placeholder={tx('When… plans changed an hour before')} maxLength={140} aria-label={tx('What happened')} className={inputClass} />
          <input value={request} onChange={(event) => setRequest(event.target.value)} placeholder={tx('Would you be willing to… tell me a day ahead')} maxLength={140} aria-label={tx('Your request')} className={inputClass} />
        </div>
        <div className='space-y-2'>
          <p className='text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>I felt</Tx></p>
          <div className='flex flex-wrap gap-2'>
            {conflictFeelings.map((item) => (
              <Pill key={item} label={item} tone='accent' active={feeling === item} onClick={() => setFeeling(feeling === item ? '' : item)} />
            ))}
          </div>
        </div>
        <div className='space-y-2'>
          <p className='text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>Because I need</Tx></p>
          <div className='flex flex-wrap gap-2'>
            {(myNeeds.length ? myNeeds : needs).map((item) => (
              <Pill key={item} label={item} active={need === item} onClick={() => setNeed(need === item ? '' : item)} />
            ))}
          </div>
        </div>
        <blockquote className='rounded-[1.2rem] border-s-4 border-[var(--color-primary)] bg-[var(--color-surface-soft)] p-4 font-heading text-xl leading-8 text-[var(--color-text-strong)]'>
          {opening || <span className='text-base text-[var(--color-muted)]'><Tx>Your sentence will appear here.</Tx></span>}
        </blockquote>
        {blame.length ? (
          <ul className='space-y-1 rounded-[1rem] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3 text-sm text-[var(--color-warning-text)]'>
            {blame.map((item) => (
              <li key={item.word} className='flex items-start gap-2'>
                <TriangleAlert size={14} className='mt-1 flex-none' />
                <span>
                  {tx('“{word}” tends to start a defence instead of a conversation. Try {instead}.', { word: tx(item.word), instead: tx(item.instead) })}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <input value={boundary} onChange={(event) => setBoundary(event.target.value)} placeholder={tx('Optional: what you will not accept (e.g. being shouted at)')} maxLength={140} aria-label={tx('What you will not accept')} className={inputClass} />
      </ToolStep>

      <SaveToThoughtsButton
        toolId='conflict-reflection'
        title={tx('Preparing for a hard conversation')}
        content={describeConflictBefore({ myNeeds, theirNeeds, theirView, heat, opening, boundary }, tx)}
        tags={['conflict', 'before']}
        disabled={!myNeeds.length && !opening}
      />
    </div>
  );
}

function AfterConversation() {
  const { tx } = useLocale();
  const [moments, setMoments] = useState<ConflictMoment[]>([]);
  const [momentText, setMomentText] = useState('');
  const [momentHeat, setMomentHeat] = useState<Heat>('calm');
  const [landed, setLanded] = useState<string[]>([]);
  const [myShare, setMyShare] = useState(50);
  const [repairs, setRepairs] = useState<string[]>([]);
  const [ownRepair, setOwnRepair] = useState('');

  const allRepairs = ownRepair.trim() ? [...repairs, ownRepair.trim()] : repairs;
  const turningPoint = moments.findIndex((moment) => moment.heat === 'heated');

  return (
    <div className='space-y-4'>
      <ToolStep number={1} title={tx('Lay out what happened')} hint={tx('Add the moments in order, in plain facts, and mark how heated each one was.')}>
        <form
          className='flex flex-col gap-2 sm:flex-row'
          onSubmit={(event) => {
            event.preventDefault();
            if (!momentText.trim()) return;
            setMoments((prev) => [...prev, { id: Date.now(), text: momentText.trim(), heat: momentHeat }]);
            setMomentText('');
          }}
        >
          <input value={momentText} onChange={(event) => setMomentText(event.target.value)} placeholder={tx('I brought up the trip')} maxLength={100} aria-label={tx('A moment in the conversation')} className={inputClass} />
          <div className='flex gap-2'>
            {(['calm', 'tense', 'heated'] as const).map((level) => (
              <button
                key={level}
                type='button'
                aria-pressed={momentHeat === level}
                onClick={() => setMomentHeat(level)}
                className={cn('rounded-full border-2 px-3 py-1 text-sm capitalize transition', momentHeat === level ? 'text-white' : 'bg-[var(--color-surface)]')}
                style={{ borderColor: heatColors[level], backgroundColor: momentHeat === level ? heatColors[level] : undefined }}
              >
                {tx(level)}
              </button>
            ))}
            <Button type='submit' size='sm' disabled={!momentText.trim()} aria-label={tx('Add moment')}>
              <Plus size={14} />
            </Button>
          </div>
        </form>

        {moments.length ? (
          <ol className='relative space-y-3 border-s-2 border-[var(--color-border)] ps-6'>
            {moments.map((moment, index) => (
              <li key={moment.id} className='relative'>
                <span className='absolute -start-[1.95rem] top-1 h-4 w-4 rounded-full border-2 border-[var(--color-panel)]' style={{ backgroundColor: heatColors[moment.heat] }} />
                <div className='flex items-start justify-between gap-2'>
                  <p className='text-sm text-[var(--color-text-strong)]'>
                    {moment.text}
                    {index === turningPoint ? <span className='ms-2 rounded-full bg-[var(--color-danger-bg)] px-2 py-0.5 text-xs text-[var(--color-danger-text)]'><Tx>where it turned</Tx></span> : null}
                  </p>
                  <button type='button' aria-label={tx('Remove {name}', { name: moment.text })} onClick={() => setMoments((prev) => prev.filter((item) => item.id !== moment.id))} className='text-[var(--color-muted)] hover:text-[var(--color-text)]'>
                    <X size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        ) : null}
        {turningPoint > 0 ? (
          <p className='text-sm text-[var(--color-muted)]'>
            {tx('It turned heated after “{moment}”. That moment is usually the one worth looking at, and the one to repair first.', { moment: moments[turningPoint - 1].text })}
          </p>
        ) : null}
      </ToolStep>

      <ToolStep number={2} title={tx('How did it land?')} hint={tx('Tap everything you felt during it.')}>
        <div className='flex flex-wrap gap-2'>
          {landedFeelings.map((item) => (
            <Pill key={item} label={item} tone='accent' active={landed.includes(item)} onClick={() => setLanded((prev) => toggle(prev, item))} />
          ))}
        </div>
      </ToolStep>

      <ToolStep number={3} title={tx('Your part, honestly')} hint={tx('Slide to split it. Neither end is usually true.')}>
        <div className='flex h-10 overflow-hidden rounded-full text-xs font-semibold text-white'>
          <div className='flex items-center justify-center bg-[var(--color-primary)] transition-all' style={{ width: `${myShare}%` }}>
            {myShare >= 15 ? tx('Me {count}%', { count: myShare }) : ''}
          </div>
          <div className='flex items-center justify-center bg-[var(--color-accent)] transition-all' style={{ width: `${100 - myShare}%` }}>
            {myShare <= 85 ? tx('Them {count}%', { count: 100 - myShare }) : ''}
          </div>
        </div>
        <input type='range' min={0} max={100} step={5} value={myShare} onChange={(event) => setMyShare(Number(event.target.value))} aria-label={tx('Your share of what happened, in percent')} className='w-full accent-[var(--color-primary)]' />
        <p className='text-sm text-[var(--color-muted)]'>
          {myShare === 0
            ? tx('All on them? Even when that is mostly true, finding one small part that was yours makes the repair easier.')
            : myShare === 100
              ? tx('All on you? That is rarely the whole picture. Be as fair to yourself as you would be to a friend.')
              : tx('Owning your part out loud is often what lets the other person own theirs.')}
        </p>
      </ToolStep>

      <ToolStep number={4} title={tx('Pick a repair')} hint={tx('Choose one or two, or write your own.')}>
        <div className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
          {repairMoves.map((move) => {
            const active = repairs.includes(move);
            return (
              <button
                key={move}
                type='button'
                aria-pressed={active}
                onClick={() => setRepairs((prev) => toggle(prev, move))}
                className={cn(
                  'rounded-[1.1rem] border p-3 text-start text-sm transition',
                  active ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/12 font-semibold' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
                )}
              >
                {tx(move)}
              </button>
            );
          })}
        </div>
        <input value={ownRepair} onChange={(event) => setOwnRepair(event.target.value)} placeholder={tx('Or your own: invite them for a walk on Sunday')} maxLength={140} aria-label={tx('Your own repair')} className={inputClass} />
        <SaveToThoughtsButton
          toolId='conflict-reflection'
          title={tx('Looking back on a hard conversation')}
          content={describeConflictAfter({ moments, landed, myShare, repairs: allRepairs }, tx)}
          tags={['conflict', 'after']}
          disabled={!moments.length && !landed.length}
        />
      </ToolStep>
    </div>
  );
}

export function ConflictTool() {
  const { tx } = useLocale();
  const [mode, setMode] = useState<'before' | 'after'>('before');
  return (
    <div className='space-y-4'>
      <div role='tablist' aria-label={tx('When')} className='inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1'>
        {([['before', 'Before a conversation'], ['after', 'After a conversation']] as const).map(([id, label]) => (
          <button
            key={id}
            type='button'
            role='tab'
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={cn('rounded-full px-4 py-1.5 text-sm font-semibold transition', mode === id ? 'bg-[var(--color-primary)] text-[var(--color-surface)]' : 'text-[var(--color-muted)]')}
          >
            {tx(label)}
          </button>
        ))}
      </div>
      {mode === 'before' ? <BeforeConversation /> : <AfterConversation />}
    </div>
  );
}
