'use client';

import Link from '@/components/common/localeLink';
import { useState } from 'react';
import { Printer } from 'lucide-react';
import { EmptyState } from '@/components/common/emptyState';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { routes } from '@/config/routes';
import { usePersonalData } from '@/hooks/usePersonalData';
import { useProfile } from '@/hooks/useProfile';
import { resultText } from '@/i18n/resultText';
import { useLocale } from '@/i18n/useLocale';
import { average, checkInDimensions, entriesSince } from '@/utils/checkIns';
import { formatDate } from '@/utils/formatting';

const periods = [30, 90, 365] as const;

export function ReportPageClient() {
  const { tx } = useLocale();
  const { results, checkIns, isReady } = usePersonalData();
  const { profile } = useProfile();
  const [days, setDays] = useState<(typeof periods)[number]>(90);
  const [includeName, setIncludeName] = useState(false);

  if (!isReady) return <div className='h-96 animate-pulse rounded-[1.6rem] bg-[var(--color-surface-soft)]' aria-busy />;

  const recentCheckIns = entriesSince(checkIns, days);
  const recentResults = entriesSince(results, days);
  const empty = !recentCheckIns.length && !recentResults.length;

  return (
    <div className='space-y-4'>
      <section className='space-y-2'>
        <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'>{tx('Summary report')}</h1>
        <p className='max-w-2xl text-[var(--color-muted)]'>
          {tx('A one-page overview you can print and take to a doctor or therapist. Nothing is sent anywhere.')}
        </p>
        <div className='flex flex-wrap items-center gap-3 print:hidden'>
          <label className='text-sm'>
            {tx('Period')}{' '}
            <select value={days} onChange={(event) => setDays(Number(event.target.value) as (typeof periods)[number])} className='rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1'>
              {periods.map((period) => <option key={period} value={period}>{tx('Last {count} days', { count: period })}</option>)}
            </select>
          </label>
          <label className='inline-flex items-center gap-2 text-sm'>
            <input type='checkbox' checked={includeName} onChange={(event) => setIncludeName(event.target.checked)} />
            {tx('Include my name')}
          </label>
          <Button onClick={() => window.print()} disabled={empty}>
            <Printer size={14} />
            {tx('Print or save as PDF')}
          </Button>
        </div>
      </section>

      {empty ? (
        <>
          <EmptyState title={tx('Nothing to report yet')} description={tx('Finish a test or save a check-in in this period and it will appear here.')} />
          <div className='flex justify-center'><Link href={routes.tests} className={buttonVariants()}>{tx('Browse tests')}</Link></div>
        </>
      ) : (
        <>
          <p className='text-sm text-[var(--color-muted)]'>
            {includeName && profile.displayName.trim() ? `${profile.displayName.trim()} · ` : ''}
            {tx('Prepared on {date}', { date: formatDate(new Date().toISOString()) })}
          </p>

          {recentResults.length ? (
            <Card className='space-y-2 p-5'>
              <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{tx('Test results')}</h2>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='text-start text-[var(--color-muted)]'>
                      {['Date', 'Test', 'Score', 'Range'].map((heading) => <th key={heading} className='py-1 pe-3 text-start font-semibold'>{tx(heading)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {recentResults.map((result) => (
                      <tr key={result.id} className='border-t border-[var(--color-border)] align-top'>
                        <td className='py-1.5 pe-3 whitespace-nowrap'>{formatDate(result.createdAt)}</td>
                        <td className='py-1.5 pe-3'>{tx(result.testTitle)}{result.crisisSignal ? <span className='block text-xs text-[var(--color-danger-text)]'>{tx('Safety flag raised')}</span> : null}</td>
                        <td className='py-1.5 pe-3 whitespace-nowrap tabular-nums'>{result.rawScore != null && result.maxScore != null ? `${result.rawScore} / ${result.maxScore}` : '—'}</td>
                        <td className='py-1.5'>{result.band ? tx(result.band.label) : resultText(tx, result).pattern}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : null}

          {recentCheckIns.length ? (
            <Card className='space-y-2 p-5 break-inside-avoid'>
              <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{tx('Daily check-ins')}</h2>
              <p className='text-sm text-[var(--color-muted)]'>{tx('Averages out of 10 across {count} check-ins.', { count: recentCheckIns.length })}</p>
              <dl className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
                {checkInDimensions.map((dimension) => (
                  <div key={dimension.key} className='rounded-xl border border-[var(--color-border)] p-2'>
                    <dt className='text-xs text-[var(--color-muted)]'>{tx(dimension.label)}</dt>
                    <dd className='font-heading text-2xl'>{average(recentCheckIns, dimension.key)}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ) : null}

          <p className='text-xs text-[var(--color-muted)]'>{tx('Self-reported screening results from a reflection app. They are not a diagnosis.')}</p>
        </>
      )}
    </div>
  );
}
