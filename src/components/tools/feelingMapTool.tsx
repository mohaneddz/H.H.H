'use client';

import { Fragment, useState, type ReactNode } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { SaveToThoughtsButton } from '@/components/tools/saveToThoughtsButton';
import { emotionFamilies } from '@/data/reflectionTools';
import { cn } from '@/utils/cn';
import {
  bodyRegions,
  cycleIntensity,
  describeFeeling,
  intensityWords,
  needs,
  suggestNeeds,
  tinySteps,
  type BodyRegionId,
  type Intensity,
  type Need,
} from '@/utils/reflection/feelings';

const inputClass =
  'h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]';

/** Simple front-facing figure; regions with two sides share one id. */
const bodyShapes: Array<{ region: BodyRegionId; shape: ReactNode }> = [
  { region: 'head', shape: <ellipse cx='100' cy='40' rx='26' ry='30' /> },
  { region: 'throat', shape: <rect x='89' y='70' width='22' height='22' rx='8' /> },
  { region: 'shoulders', shape: <path d='M 52 112 Q 56 94 86 92 L 114 92 Q 144 94 148 112 Z' /> },
  { region: 'chest', shape: <rect x='64' y='114' width='72' height='56' rx='16' /> },
  { region: 'stomach', shape: <rect x='68' y='172' width='64' height='52' rx='16' /> },
  { region: 'arms', shape: <><rect x='34' y='114' width='26' height='108' rx='13' /><rect x='140' y='114' width='26' height='108' rx='13' /></> },
  { region: 'hands', shape: <><circle cx='47' cy='238' r='14' /><circle cx='153' cy='238' r='14' /></> },
  { region: 'legs', shape: <><rect x='70' y='228' width='28' height='140' rx='14' /><rect x='102' y='228' width='28' height='140' rx='14' /></> },
];

function Step({ number, title, hint, children }: { number: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <Card className='space-y-4 p-5'>
      <div className='flex items-baseline gap-3'>
        <span className='font-heading text-3xl text-[var(--color-primary)]'>{number}</span>
        <div>
          <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{title}</h2>
          {hint ? <p className='text-sm text-[var(--color-muted)]'>{hint}</p> : null}
        </div>
      </div>
      {children}
    </Card>
  );
}

function BodyMap({ body, color, onTap }: { body: Partial<Record<BodyRegionId, Intensity>>; color: string; onTap: (region: BodyRegionId) => void }) {
  return (
    <svg viewBox='0 0 200 380' className='mx-auto h-[22rem] w-auto' role='group' aria-label='Body map'>
      {bodyShapes.map(({ region, shape }) => {
        const level = body[region] ?? 0;
        const label = bodyRegions.find((item) => item.id === region)!.label;
        return (
          <g
            key={region}
            role='button'
            tabIndex={0}
            aria-label={`${label}: ${level ? intensityWords[level] : 'not noticed'}. Tap to change.`}
            onClick={() => onTap(region)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onTap(region);
              }
            }}
            className='cursor-pointer outline-none focus-visible:opacity-80'
            style={{ fill: level ? color : 'var(--color-surface-soft)', fillOpacity: level ? 0.3 + level * 0.23 : 1, stroke: 'var(--color-border)', strokeWidth: 1.5, transition: 'fill-opacity 250ms, fill 250ms' }}
          >
            <title>{label}</title>
            {shape}
          </g>
        );
      })}
    </svg>
  );
}

export function FeelingMapTool() {
  const [trigger, setTrigger] = useState('');
  const [openFamily, setOpenFamily] = useState<string | null>(null);
  const [feelings, setFeelings] = useState<Array<{ label: string; familyId: string }>>([]);
  const [body, setBody] = useState<Partial<Record<BodyRegionId, Intensity>>>({});
  const [chosenNeeds, setChosenNeeds] = useState<Need[]>([]);
  const [step, setStep] = useState('');

  const familyIds = [...new Set(feelings.map((feeling) => feeling.familyId))];
  const suggested = suggestNeeds(familyIds);
  const orderedNeeds = [...suggested, ...needs.filter((need) => !suggested.includes(need))];
  const bodyColor = emotionFamilies.find((family) => family.id === familyIds[0])?.color ?? 'var(--color-primary)';
  const feltRegions = bodyRegions.filter((region) => (body[region.id] ?? 0) > 0);

  const toggleFeeling = (label: string, familyId: string) =>
    setFeelings((prev) => (prev.some((item) => item.label === label) ? prev.filter((item) => item.label !== label) : [...prev, { label, familyId }]));

  const chain = [
    { label: 'Happened', value: trigger.trim() },
    { label: 'Feeling', value: feelings.map((feeling) => feeling.label).join(', ') },
    { label: 'Body', value: feltRegions.map((region) => region.label).join(', ') },
    { label: 'Need', value: chosenNeeds.join(', ') },
    { label: 'Step', value: step.trim() },
  ];

  return (
    <div className='space-y-4'>
      <Step number={1} title='What just happened?' hint='A few words is enough: where you were, who was there, what was said.'>
        <input value={trigger} onChange={(event) => setTrigger(event.target.value)} placeholder='My friend cancelled again an hour before' maxLength={160} aria-label='What happened' className={inputClass} />
      </Step>

      <Step number={2} title='Name the feeling' hint='Pick a family, then the word that fits best. More than one is normal.'>
        <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6'>
          {emotionFamilies.map((family) => {
            const count = feelings.filter((feeling) => feeling.familyId === family.id).length;
            const open = openFamily === family.id;
            return (
              <button
                key={family.id}
                type='button'
                aria-expanded={open}
                onClick={() => setOpenFamily(open ? null : family.id)}
                className={cn('relative rounded-[1.1rem] border-2 p-3 text-start text-sm font-semibold transition', open ? 'scale-[1.03] shadow-md' : 'hover:-translate-y-0.5')}
                style={{ borderColor: family.color, backgroundColor: `${family.color}${open || count ? '33' : '14'}`, color: 'var(--color-text-strong)' }}
              >
                {family.label}
                {count ? (
                  <span className='absolute end-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] text-white' style={{ backgroundColor: family.color }}>
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {openFamily ? (
          <div className='flex flex-wrap gap-2 rounded-[1.1rem] bg-[var(--color-surface-soft)] p-3'>
            {emotionFamilies
              .find((family) => family.id === openFamily)!
              .feelings.flatMap((feeling) => [feeling.label, ...feeling.nuances])
              .map((label) => {
                const family = emotionFamilies.find((item) => item.id === openFamily)!;
                const active = feelings.some((feeling) => feeling.label === label);
                return (
                  <button
                    key={label}
                    type='button'
                    aria-pressed={active}
                    onClick={() => toggleFeeling(label, family.id)}
                    className='rounded-full border px-3 py-1 text-sm transition'
                    style={active ? { backgroundColor: family.color, borderColor: family.color, color: 'white' } : { borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
                  >
                    {label}
                  </button>
                );
              })}
          </div>
        ) : null}
      </Step>

      <Step number={3} title='Find it in your body' hint='Tap where you notice it. Tap again to make it stronger; a fourth tap clears it.'>
        <div className='grid items-center gap-4 md:grid-cols-[auto_minmax(0,1fr)]'>
          <BodyMap body={body} color={bodyColor} onTap={(region) => setBody((prev) => ({ ...prev, [region]: cycleIntensity(prev[region] ?? 0) }))} />
          <div className='space-y-2 text-sm text-[var(--color-muted)]'>
            {feltRegions.length ? (
              <ul className='space-y-1'>
                {feltRegions.map((region) => (
                  <li key={region.id}>
                    <span className='font-semibold text-[var(--color-text-strong)]'>{region.label}</span> — {intensityWords[body[region.id]!]}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Tightness, heat, heaviness, buzzing, a knot. Feelings usually show up somewhere before we have words for them.</p>
            )}
          </div>
        </div>
      </Step>

      <Step number={4} title='What might you need?' hint={suggested.length ? 'Needs that often sit under what you picked are marked first.' : 'Pick a feeling above to get suggestions, or choose directly.'}>
        <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4'>
          {orderedNeeds.map((need) => {
            const active = chosenNeeds.includes(need);
            return (
              <button
                key={need}
                type='button'
                aria-pressed={active}
                onClick={() => setChosenNeeds((prev) => (active ? prev.filter((item) => item !== need) : [...prev, need]))}
                className={cn(
                  'flex items-center justify-between rounded-[1.1rem] border px-3 py-2.5 text-sm transition',
                  active ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-surface)]' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
                )}
              >
                {need}
                {suggested.includes(need) && !active ? <Sparkles size={13} className='text-[var(--color-accent)]' aria-label='suggested' /> : null}
              </button>
            );
          })}
        </div>
      </Step>

      <Step number={5} title='One tiny step' hint='Something you could do in the next hour. Tap an idea or write your own.'>
        {chosenNeeds.length ? (
          <div className='space-y-2'>
            {chosenNeeds.map((need) => (
              <div key={need} className='flex flex-wrap items-center gap-2'>
                <span className='w-24 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]'>{need}</span>
                {tinySteps[need].map((idea) => (
                  <button
                    key={idea}
                    type='button'
                    onClick={() => setStep(idea)}
                    className={cn(
                      'rounded-full border px-3 py-1 text-sm transition',
                      step === idea ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/15' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50',
                    )}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : null}
        <input value={step} onChange={(event) => setStep(event.target.value)} placeholder='Text my friend that I was looking forward to it' maxLength={160} aria-label='Your tiny step' className={inputClass} />
      </Step>

      <Card className='space-y-4 p-5'>
        <p className='text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>The chain</p>
        <div className='flex flex-wrap items-stretch gap-2'>
          {chain.map((link, index) => (
            <Fragment key={link.label}>
              {index ? <ArrowRight size={16} className='self-center text-[var(--color-muted)]' aria-hidden /> : null}
              <div className={cn('min-w-[7rem] flex-1 rounded-[1rem] border p-3 transition', link.value ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary)]/8' : 'border-dashed border-[var(--color-border)]')}>
                <p className='text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'>{link.label}</p>
                <p className='text-sm text-[var(--color-text-strong)]'>{link.value || '…'}</p>
              </div>
            </Fragment>
          ))}
        </div>
        <SaveToThoughtsButton
          toolId='why-feel-this'
          title={feelings.length ? `Feeling ${feelings[0].label.toLowerCase()}` : 'Why I feel this'}
          content={describeFeeling({ trigger, feelings: feelings.map((feeling) => feeling.label), body, needs: chosenNeeds, step })}
          tags={['feelings', ...familyIds]}
          disabled={!feelings.length}
        />
      </Card>
    </div>
  );
}
