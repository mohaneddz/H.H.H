'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useLocalePush } from '@/components/common/localeLink';
import { routes } from '@/config/routes';
import { learnData } from '@/data/learn';
import { reflectionToolsData } from '@/data/reflectionTools';
import { testsData } from '@/data/tests';
import { useLocale } from '@/i18n/useLocale';
import { cn } from '@/utils/cn';
import { searchEntries, type SearchEntry } from '@/utils/search';

export const openSearchEvent = 'happy-healthy-human:search';

const pages = [
  ['Check-in', routes.checkIn],
  ['Dashboard', routes.dashboard],
  ['My safety plan', routes.safetyPlan],
  ['Summary report', routes.report],
  ['Your results', routes.results],
  ['Saved thoughts', routes.savedThoughts],
  ['AI interpreter', routes.aiInterpreter],
  ['Profile', routes.profile],
  ['Privacy', routes.privacy],
] as const;

export function CommandPalette() {
  const { tx } = useLocale();
  const push = useLocalePush();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const entries = useMemo<SearchEntry[]>(
    () => [
      ...pages.map(([title, href]) => ({ href, title: tx(title), kind: tx('Page'), keywords: title })),
      ...testsData
        .filter((test) => test.status !== 'pending' && test.questions.length)
        .map((test) => ({ href: routes.test(test.slug), title: tx(test.title), kind: tx('Test'), keywords: `${test.title} ${test.tags.join(' ')} ${test.category}` })),
      ...reflectionToolsData.map((tool) => ({ href: routes.tool(tool.id), title: tx(tool.title), kind: tx('Tool'), keywords: `${tool.title} ${tx(tool.description)}` })),
      ...learnData.map((article) => ({ href: routes.article(article.id), title: tx(article.title), kind: tx('Article'), keywords: article.title })),
    ],
    [tx],
  );
  const results = searchEntries(entries, query);

  useEffect(() => {
    const open = () => {
      if (dialogRef.current?.open) return;
      setQuery('');
      setActive(0);
      dialogRef.current?.showModal();
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(openSearchEvent, open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(openSearchEvent, open);
    };
  }, []);

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    dialogRef.current?.close();
    push(entry.href);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={tx('Search')}
      className='m-auto mt-24 w-[min(34rem,calc(100vw-2rem))] rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-0 text-[var(--color-text)] shadow-[var(--shadow-card)] backdrop:bg-black/40'
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <div className='flex items-center gap-2 border-b border-[var(--color-border)] px-4'>
        <Search size={16} className='shrink-0 text-[var(--color-muted)]' />
        <input
          autoFocus
          role='combobox'
          aria-expanded
          aria-controls='search-results'
          aria-activedescendant={results[active] ? `search-result-${active}` : undefined}
          aria-label={tx('Search')}
          placeholder={tx('Search tests, tools and articles…')}
          className='h-12 min-w-0 flex-1 bg-transparent text-sm outline-none'
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              const step = event.key === 'ArrowDown' ? 1 : -1;
              setActive((value) => (value + step + results.length) % Math.max(results.length, 1));
            }
            if (event.key === 'Enter') go(results[active]);
          }}
        />
      </div>
      <ul id='search-results' role='listbox' aria-label={tx('Search')} className='max-h-80 overflow-y-auto p-2'>
        {results.map((entry, index) => (
          <li
            key={entry.href}
            id={`search-result-${index}`}
            role='option'
            aria-selected={index === active}
            onMouseEnter={() => setActive(index)}
            onClick={() => go(entry)}
            className={cn('flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm', index === active && 'bg-[var(--color-surface-soft)]')}
          >
            <span className='min-w-0 truncate'>{entry.title}</span>
            <span className='shrink-0 text-xs text-[var(--color-muted)]'>{entry.kind}</span>
          </li>
        ))}
        {!results.length ? <li className='px-3 py-2 text-sm text-[var(--color-muted)]'>{tx('Nothing matches.')}</li> : null}
      </ul>
    </dialog>
  );
}
