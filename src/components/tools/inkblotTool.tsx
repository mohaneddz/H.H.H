'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Plus, RotateCcw, RotateCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { inkblotCredit, inkblotPlates, type InkblotPlate } from '@/data/inkblotPlates';
import { cn } from '@/utils/cn';
import { createAnswerClock, formatDuration } from '@/utils/timing';
import {
  describeInkblotSession,
  orientationMarks,
  summariseInkblots,
  toUprightPoint,
  turn,
  type InkblotCardRecord,
  type InkblotResponse,
  type Rotation,
} from '@/utils/inkblot';
import { Tx } from '@/i18n/translated';
import { useLocale } from '@/i18n/useLocale';

const maxResponsesPerCard = 5;

function Marker({ point, label, rotation, pending = false }: { point: { x: number; y: number }; label: string; rotation: Rotation; pending?: boolean }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-[0.7rem] font-bold shadow-md',
        pending ? 'border-[var(--color-primary)] bg-[var(--color-panel)] text-[var(--color-primary)]' : 'border-white bg-[var(--color-primary)] text-white',
      )}
      style={{ left: `${point.x}%`, top: `${point.y}%`, rotate: `${-rotation * 90}deg` }}
    >
      {label}
    </span>
  );
}

function PlateStage({
  plate,
  rotation,
  responses,
  pendingPoint,
  onTap,
}: {
  plate: InkblotPlate;
  rotation: Rotation;
  responses: InkblotResponse[];
  pendingPoint: { x: number; y: number } | null;
  onTap: (point: { x: number; y: number }) => void;
}) {
  const { tx } = useLocale();
  return (
    <button
      type='button'
      aria-label={tx('Card {card}. Tap where you see something.', { card: plate.roman })}
      className='relative mx-auto block aspect-square w-full max-w-[34rem] cursor-crosshair overflow-hidden rounded-[1.4rem] border border-[var(--color-border)] bg-[#f4efe6]'
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        onTap(toUprightPoint(x, y, rotation));
      }}
    >
      <span className='absolute inset-0 transition-transform duration-500 ease-out' style={{ transform: `rotate(${rotation * 90}deg)` }}>
        <Image src={plate.src} alt='' fill sizes='(max-width: 640px) 100vw, 34rem' className='object-contain p-3' priority />
        {responses.map((response, index) =>
          response.point ? <Marker key={index} point={response.point} label={String(index + 1)} rotation={rotation} /> : null,
        )}
        {pendingPoint ? <Marker point={pendingPoint} label={String(responses.length + 1)} rotation={rotation} pending /> : null}
      </span>
    </button>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <Card className='space-y-5 p-6'>
      <h2 className='font-heading text-3xl text-[var(--color-text-strong)]'><Tx>Ten cards, first impressions</Tx></h2>
      <div className='max-w-2xl space-y-3 text-sm leading-7 text-[var(--color-muted)]'>
        <p>
          <Tx>These are the ten original inkblots Hermann Rorschach published in 1921. For each one, say what it might be. There are no right answers, and seeing nothing at all is fine too.</Tx>
        </p>
        <ul className='list-disc space-y-1 ps-5'>
          <li><Tx>Tap the card to mark where you see something, or leave it unmarked if you mean the whole blot.</Tx></li>
          <li><Tx>Turn the card if you want to. People often do.</Tx></li>
          <li><Tx>The time until your first answer on each card is noted, the same thing an examiner would write down.</Tx></li>
        </ul>
        <p className='rounded-xl bg-[var(--color-surface-soft)] p-3'>
          <Tx>This is not a Rorschach assessment. A real one is given and scored by a trained examiner using a licensed system. Nothing here scores, labels or diagnoses you; at the end you just see how you went through the cards.</Tx>
        </p>
      </div>
      <Button onClick={onStart}>
        <Tx>Show the first card</Tx>
        <ArrowRight size={14} />
      </Button>
    </Card>
  );
}

function Summary({ records, onRestart }: { records: InkblotCardRecord[]; onRestart: () => void }) {
  const { tx } = useLocale();
  const summary = summariseInkblots(records, inkblotPlates);
  const roman = (plate: number) => inkblotPlates[plate - 1]?.roman ?? String(plate);
  const stats = [
    { label: 'Total time', value: formatDuration(summary.totalMs) },
    { label: 'Responses', value: String(summary.responses) },
    { label: 'Average time to first answer', value: summary.averageReactionMs !== null ? formatDuration(summary.averageReactionMs) : '—' },
    { label: 'Cards you turned', value: String(summary.turnedCards) },
  ];

  return (
    <div className='space-y-4'>
      <Card className='space-y-5 p-6'>
        <h2 className='font-heading text-3xl text-[var(--color-text-strong)]'><Tx>How you went through the cards</Tx></h2>
        <dl className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          {stats.map((stat) => (
            <div key={stat.label} className='rounded-[1rem] bg-[var(--color-surface-soft)] p-3'>
              <dt className='text-xs text-[var(--color-muted)]'>{tx(stat.label)}</dt>
              <dd className='font-heading text-2xl text-[var(--color-text-strong)]'>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <ul className='space-y-2 text-sm leading-7 text-[var(--color-muted)]'>
          {summary.slowest && summary.fastest && summary.slowest.plate !== summary.fastest.plate ? (
            <li>
              {tx('Card {fast} came quickest ({fastTime}); card {slow} took longest ({slowTime}). The slow ones are often worth a second look: what made them harder to name?', {
                fast: roman(summary.fastest.plate),
                fastTime: formatDuration(summary.fastest.reactionMs),
                slow: roman(summary.slowest.plate),
                slowTime: formatDuration(summary.slowest.reactionMs),
              })}
            </li>
          ) : null}
          {summary.colourReactionMs !== null && summary.greyReactionMs !== null ? (
            <li>
              {tx('On average you took {colour} on the coloured cards and {grey} on the black-and-grey ones. Examiners have long noted this difference; on its own it says nothing about you.', {
                colour: formatDuration(summary.colourReactionMs),
                grey: formatDuration(summary.greyReactionMs),
              })}
            </li>
          ) : null}
          <li>
            {tx('{whole} of {total} answers used the whole blot; the rest picked out a part of it.', { whole: summary.wholeResponses, total: summary.responses })}
          </li>
          {summary.passed.length ? <li>{tx('Nothing came to mind on card {cards}', { cards: summary.passed.map(roman).join(', ') })}.</li> : null}
        </ul>
        <div className='flex flex-wrap gap-3'>
          <SaveToThoughtsButton
            toolId='inkblot-reflection'
            title={tx('What I saw in the inkblots')}
            content={describeInkblotSession(records, inkblotPlates, tx)}
            tags={['inkblots']}
            disabled={!summary.responses}
          />
          <Button variant='secondary' onClick={onRestart}>
            <RotateCcw size={14} />
            <Tx>Go through them again</Tx>
          </Button>
        </div>
      </Card>

      <div className='grid gap-3 sm:grid-cols-2'>
        {records.map((record) => {
          const plate = inkblotPlates[record.plate - 1];
          return (
            <Card key={record.plate} className='flex gap-4 p-4'>
              <div className='relative h-20 w-24 flex-none overflow-hidden rounded-xl bg-[#f4efe6]'>
                <Image src={plate.src} alt={tx('Card {card}', { card: plate.roman })} fill sizes='6rem' className='object-contain p-1' />
              </div>
              <div className='min-w-0 space-y-1 text-sm'>
                <p className='font-semibold text-[var(--color-text-strong)]'>
                  {tx('Card {card}', { card: plate.roman })}
                  <span className='ms-2 font-normal tabular-nums text-[var(--color-muted)]'>
                    {record.reactionMs !== null ? tx('first answer in {time}', { time: formatDuration(record.reactionMs) }) : tx('nothing')}
                  </span>
                </p>
                {record.responses.length ? (
                  <ol className='list-decimal space-y-0.5 ps-5 text-[var(--color-muted)]'>
                    {record.responses.map((response, index) => (
                      <li key={index}>
                        {response.text}
                        <span className='ms-1 text-xs'>
                          {response.point ? '' : `· ${tx('whole')}`}
                          {response.rotation ? ` · ${tx('held {mark}', { mark: orientationMarks[response.rotation] })}` : ''}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      <p className='text-center text-xs text-[var(--color-muted)]'>{inkblotCredit}</p>
    </div>
  );
}

export function InkblotTool() {
  const { tx } = useLocale();
  const [phase, setPhase] = useState<'intro' | 'cards' | 'summary'>('intro');
  const [cardIndex, setCardIndex] = useState(0);
  const [records, setRecords] = useState<InkblotCardRecord[]>([]);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [turns, setTurns] = useState(0);
  const [responses, setResponses] = useState<InkblotResponse[]>([]);
  const [text, setText] = useState('');
  const [pendingPoint, setPendingPoint] = useState<{ x: number; y: number } | null>(null);
  const clockRef = useRef(createAnswerClock());

  const plate = inkblotPlates[cardIndex];

  useEffect(() => {
    if (phase !== 'cards') return;
    const clock = clockRef.current;
    const sync = () => (document.visibilityState === 'visible' ? clock.resume() : clock.pause());
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      clock.pause();
    };
  }, [phase, cardIndex]);

  const markFirstResponse = () => clockRef.current.answer('first');

  const showCard = (index: number) => {
    clockRef.current = createAnswerClock();
    setCardIndex(index);
    setRotation(0);
    setTurns(0);
    setResponses([]);
    setText('');
    setPendingPoint(null);
  };

  const start = () => {
    setRecords([]);
    showCard(0);
    setPhase('cards');
  };

  const addResponse = () => {
    if (!text.trim() || responses.length >= maxResponsesPerCard) return;
    markFirstResponse();
    setResponses((prev) => [...prev, { text: text.trim(), rotation, ...(pendingPoint ? { point: pendingPoint } : {}) }]);
    setText('');
    setPendingPoint(null);
  };

  const finishCard = () => {
    const timing = clockRef.current.snapshot();
    const record: InkblotCardRecord = {
      plate: plate.number,
      reactionMs: responses.length ? (timing.questions[0]?.latencyMs ?? timing.totalMs) : null,
      totalMs: timing.totalMs,
      turns,
      responses,
    };
    setRecords((prev) => [...prev, record]);

    if (cardIndex === inkblotPlates.length - 1) {
      setPhase('summary');
      return;
    }
    showCard(cardIndex + 1);
  };

  const rotate = (direction: 1 | -1) => {
    setRotation((current) => turn(current, direction));
    setTurns((count) => count + 1);
  };

  if (phase === 'intro') return <Intro onStart={start} />;
  if (phase === 'summary') return <Summary records={records} onRestart={start} />;

  return (
    <div className='grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]'>
      <Card className='space-y-4 p-4 sm:p-5'>
        <div className='flex items-center justify-between gap-3'>
          <p className='text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>
            {tx('Card {card}', { card: plate.roman })} · {tx('Card {current} of {total}', { current: cardIndex + 1, total: inkblotPlates.length })}
          </p>
          <div className='flex gap-2'>
            <Button variant='secondary' size='sm' onClick={() => rotate(-1)} aria-label={tx('Turn the card left')}>
              <RotateCcw size={14} />
            </Button>
            <Button variant='secondary' size='sm' onClick={() => rotate(1)} aria-label={tx('Turn the card right')}>
              <RotateCw size={14} />
            </Button>
          </div>
        </div>
        <Progress value={(cardIndex / inkblotPlates.length) * 100} />
        <PlateStage
          plate={plate}
          rotation={rotation}
          responses={responses}
          pendingPoint={pendingPoint}
          onTap={(point) => {
            markFirstResponse();
            setPendingPoint(point);
          }}
        />
      </Card>

      <Card className='flex flex-col gap-4 p-5'>
        <h2 className='font-heading text-3xl text-[var(--color-text-strong)]'><Tx>What might this be?</Tx></h2>

        <form
          className='space-y-3'
          onSubmit={(event) => {
            event.preventDefault();
            addResponse();
          }}
        >
          <input
            value={text}
            onChange={(event) => {
              if (!text && event.target.value) markFirstResponse();
              setText(event.target.value);
            }}
            placeholder={tx('Two people dancing, a moth, a mask…')}
            maxLength={120}
            autoFocus
            disabled={responses.length >= maxResponsesPerCard}
            className='h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]'
            aria-label={tx('What you see')}
          />
          <div className='flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-muted)]'>
            <span>
              {pendingPoint ? (
                <button type='button' className='inline-flex items-center gap-1 underline' onClick={() => setPendingPoint(null)}>
                  <X size={12} />
                  <Tx>Use the whole blot instead</Tx>
                </button>
              ) : (
                tx('Whole blot — tap the card to point at a part')
              )}
            </span>
            <Button type='submit' size='sm' disabled={!text.trim() || responses.length >= maxResponsesPerCard}>
              <Plus size={14} />
              <Tx>Add</Tx>
            </Button>
          </div>
        </form>

        {responses.length ? (
          <ol className='space-y-2 text-sm'>
            {responses.map((response, index) => (
              <li key={index} className='flex items-center gap-2 rounded-xl bg-[var(--color-surface-soft)] px-3 py-2'>
                <span className='flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[var(--color-primary)] text-[0.65rem] font-bold text-white'>
                  {index + 1}
                </span>
                <span className='min-w-0 flex-1 truncate text-[var(--color-text)]'>{response.text}</span>
                <span className='text-xs text-[var(--color-muted)]'>{response.point ? '' : tx('whole')}</span>
                <button
                  type='button'
                  aria-label={tx('Remove {text}', { text: response.text })}
                  className='text-[var(--color-muted)] hover:text-[var(--color-text)]'
                  onClick={() => setResponses((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className='text-sm leading-7 text-[var(--color-muted)]'><Tx>Say the first thing that comes to mind. You can add more than one.</Tx></p>
        )}

        <div className='mt-auto flex flex-wrap justify-end gap-2'>
          {responses.length ? (
            <Button onClick={finishCard}>
              {cardIndex === inkblotPlates.length - 1 ? tx('See how you went through them') : tx('Next card')}
              <ArrowRight size={14} />
            </Button>
          ) : (
            <Button variant='secondary' onClick={finishCard}>
              <Tx>Nothing comes to mind</Tx>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
