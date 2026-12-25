'use client';

import { useState } from 'react';
import { Plus, Printer, X } from 'lucide-react';
import { CrisisResourceList } from '@/components/common/crisisResourceList';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useSafetyPlan } from '@/hooks/useSafetyPlan';
import { useLocale } from '@/i18n/useLocale';
import { safetyPlanSections } from '@/utils/storage/safetyPlan';

export function SafetyPlanPageClient() {
  const { tx } = useLocale();
  const { plan, addItem, removeItem } = useSafetyPlan();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return (
    <div className='space-y-4'>
      <section className='space-y-2'>
        <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'>{tx('My safety plan')}</h1>
        <p className='max-w-2xl text-[var(--color-muted)]'>
          {tx('A short plan to reach for when things get hard. Fill it in on a calm day, ideally with someone you trust or a professional. It stays on this device.')}
        </p>
        <Button variant='secondary' onClick={() => window.print()} className='print:hidden'>
          <Printer size={14} />
          {tx('Print or save as PDF')}
        </Button>
      </section>

      <Card className='space-y-3 border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]'>
        <h2 className='font-heading text-2xl'>{tx('If you are in danger now')}</h2>
        <CrisisResourceList />
      </Card>

      {safetyPlanSections.map((section, index) => (
        <Card key={section.key} className='space-y-3 p-5 break-inside-avoid'>
          <div>
            <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{index + 1}. {tx(section.title)}</h2>
            <p className='text-sm text-[var(--color-muted)]'>{tx(section.hint)}</p>
          </div>
          {plan[section.key].length ? (
            <ul className='space-y-1.5'>
              {plan[section.key].map((item) => (
                <li key={item} className='flex items-center justify-between gap-2 rounded-xl bg-[var(--color-surface-soft)] px-3 py-2 text-sm'>
                  <span className='min-w-0 break-words'>{item}</span>
                  <button type='button' className='shrink-0 text-[var(--color-muted)] print:hidden' aria-label={tx('Remove {item}', { item })} onClick={() => removeItem(section.key, item)}>
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <form
            className='flex gap-2 print:hidden'
            onSubmit={(event) => {
              event.preventDefault();
              addItem(section.key, drafts[section.key] ?? '');
              setDrafts((current) => ({ ...current, [section.key]: '' }));
            }}
          >
            <Input
              value={drafts[section.key] ?? ''}
              maxLength={200}
              aria-label={tx(section.title)}
              placeholder={tx(section.placeholder)}
              onChange={(event) => setDrafts((current) => ({ ...current, [section.key]: event.target.value }))}
            />
            <Button type='submit' variant='secondary' aria-label={tx('Add')}>
              <Plus size={16} />
            </Button>
          </form>
        </Card>
      ))}
    </div>
  );
}
