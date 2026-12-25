'use client';

import { useMemo } from 'react';
import { CategoryFilter } from '@/components/test/categoryFilter';
import { SearchInput } from '@/components/test/searchInput';
import { TestCard } from '@/components/test/testCard';
import { useTests } from '@/hooks/useTests';
import { TestsIntro } from '@/sections/tests/intro';
import { EnglishContentNotice } from '@/components/common/englishContentNotice';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

export function TestsLibraryPage() {
  const { tx } = useLocale();
  const {
    allTests,
    tests,
    query,
    category,
    depth,
    tone,
    compliance,
    setQuery,
    setCategory,
    setDepth,
    setTone,
    setCompliance,
  } = useTests();

  const categories = useMemo(() => ['all', ...new Set(allTests.map((test) => test.category))], [allTests]);
  const hasActiveFilters = query || category !== 'all' || depth !== 'all' || tone !== 'all' || compliance !== 'all';

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setDepth('all');
    setTone('all');
    setCompliance('all');
  };

  return (
    <div className='space-y-8'>
      <TestsIntro />
      <EnglishContentNotice />

      <div className='rounded-[2rem] border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-5 shadow-[0_24px_65px_rgba(8,15,24,0.06)] md:p-6'>
        <div className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <p className='text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>Search and filters</Tx></p>
            <div className='flex items-center gap-4'>
              <p className='text-sm text-[var(--color-muted)]'>
                <span className='font-semibold text-[var(--color-text-strong)]'>{tests.length}</span>{' '}<Tx>matches</Tx>
              </p>
              {hasActiveFilters ? (
                <button
                  type='button'
                  onClick={resetFilters}
                  className='text-sm font-medium text-[var(--color-primary)] transition hover:text-[var(--color-text-strong)]'
                >
                  <Tx>Reset all</Tx>
                </button>
              ) : null}
            </div>
          </div>

          <div className='grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_auto_auto_auto] xl:items-center'>
            <SearchInput value={query} onChange={setQuery} />
            <CategoryFilter categories={['all', 'quick', 'medium', 'deep']} active={depth} onSelect={setDepth} label={tx('Depth')} />
            <CategoryFilter categories={['all', 'fun', 'serious', 'reflective']} active={tone} onSelect={setTone} label={tx('Tone')} />
            <CategoryFilter
              categories={['all', 'active', 'caution', 'licensed']}
              active={compliance}
              onSelect={setCompliance}
              label={tx('Availability')}
            />
          </div>
        </div>
      </div>

      <div className='space-y-3'>
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-muted)]'><Tx>Browse by category</Tx></h2>
          <p className='text-sm text-[var(--color-muted)]'><Tx>Single-tap shortcuts instead of the long dropdown.</Tx></p>
        </div>
        <CategoryFilter categories={categories} active={category} onSelect={setCategory} mode='chips' />
      </div>

      {tests.length ? (
        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {tests.map((test) => (
            <TestCard key={test.id} test={test} compact />
          ))}
        </div>
      ) : (
        <div className='rounded-[1.8rem] border border-[var(--color-panel-border)] bg-[var(--color-panel)] p-8 text-center'>
          <p className='text-lg font-semibold text-[var(--color-text-strong)]'><Tx>No tests match those filters.</Tx></p>
          <p className='mt-2 text-sm text-[var(--color-muted)]'><Tx>Try a broader search or reset the current filters.</Tx></p>
          {hasActiveFilters ? (
            <div className='mt-4'>
              <button
                type='button'
                onClick={resetFilters}
                className='rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)]/35 hover:text-[var(--color-text-strong)]'
              >
                <Tx>Reset filters</Tx>
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
