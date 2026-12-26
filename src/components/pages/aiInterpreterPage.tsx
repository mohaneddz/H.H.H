'use client';

import { createId } from '@/utils/id';
import Link from '@/components/common/localeLink';
import { useEffect, useRef, useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Sparkles } from 'lucide-react';
import { useAIInterpretation } from '@/hooks/useAiInterpretation';
import type { AIInterpretationMode, TestResultSummary } from '@/types/result';
import { AIMarkdown } from '@/components/ai/aiMarkdown';
import { ModeSelector } from '@/components/ai/modeSelector';
import { AIChatBox } from '@/components/ai/aiChatBox';
import { CrisisResourceCard } from '@/components/results/crisisResourceCard';
import { EmptyState } from '@/components/common/emptyState';
import { Card } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { routes } from '@/config/routes';
import { useResult } from '@/hooks/useResults';
import { usePersonalData } from '@/hooks/usePersonalData';
import { toResultContext } from '@/utils/ai/context';
import { resultText } from '@/i18n/resultText';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

const modes: Array<{ id: AIInterpretationMode; title: string; description: string }> = [
  { id: 'gentle-explanation', title: 'Gentle explanation', description: 'A soft, clear breakdown of your result.' },
  { id: 'honest-mirror', title: 'Honest mirror', description: 'A direct reflection that names a likely blind spot.' },
  { id: 'practical-advice', title: 'Practical advice', description: 'Three realistic actions for the next week.' },
  { id: 'ask-me-questions', title: 'Ask me questions', description: 'Open questions so you can interpret it yourself.' },
  { id: 'explain-simply', title: 'Explain simply', description: 'Plain language, no psychology terms.' },
  { id: 'journal-prompts', title: 'Journal prompts', description: 'Five prompts to write about.' },
];

export function AIInterpreterPage({ resultId }: { resultId?: string }) {
  const { tx } = useLocale();
  const { result, isReady } = useResult(resultId);

  if (!isReady) {
    return <div className='h-96 animate-pulse rounded-[1.6rem] bg-[var(--color-surface-soft)]' aria-busy />;
  }

  if (!result) {
    return (
      <div className='space-y-4'>
        <EmptyState title={tx('Nothing to interpret yet')} description={tx('Finish a test first. The interpreter only works on your own results, never on sample data.')} />
        <div className='flex justify-center'>
          <Link href={routes.tests} className={buttonVariants()}><Tx>Browse tests</Tx></Link>
        </div>
      </div>
    );
  }

  return <ResultInterpreter key={result.id} result={result} />;
}

function ResultInterpreter({ result }: { result: TestResultSummary }) {
  const { tx } = useLocale();
  const [mode, setMode] = useState<AIInterpretationMode>('gentle-explanation');
  const [savedFor, setSavedFor] = useState<string | null>(null);
  const ai = useAIInterpretation();
  const { mutate } = ai;
  const { saveThought } = usePersonalData();
  const started = useRef(false);
  const context = toResultContext(result);

  useEffect(() => {
    // Wait until mounted; Strict Mode cancels its first effect setup.
    if (started.current) return;
    const timer = setTimeout(() => {
      started.current = true;
      mutate({ mode: 'gentle-explanation', context });
    }, 0);
    return () => clearTimeout(timer);
  }, [context, mutate]);

  const modeTitle = modes.find((item) => item.id === mode)?.title ?? mode;
  const responseTitle = modes.find((item) => item.id === ai.variables?.mode)?.title ?? modeTitle;

  return (
    <div className='space-y-4'>
      <Card className='flex flex-col gap-5 border-[var(--color-panel-border)] bg-[var(--color-panel)] sm:p-6 lg:flex-row lg:items-start lg:justify-between'>
        <div className='min-w-0 space-y-2'>
          <h1 className='font-heading text-5xl text-[var(--color-text-strong)]'>
            <Tx>AI</Tx>{' '}<span className='text-[var(--color-primary)]'><Tx>Interpreter</Tx></span>
          </h1>
          <p className='text-[var(--color-muted)]'>
            <Tx>Interpreting</Tx>{' '}<Link href={routes.result(result.id)} className='font-semibold text-[var(--color-text)] underline'>{tx(result.testTitle)}</Link>: {resultText(tx, result).pattern}.
          </p>
          <p className='text-xs text-[var(--color-muted)]'>
            <Tx>A gentle explanation starts automatically. Only the result summary is sent to Groq — test name, score, range and subscales. Your individual answers, name and notes never leave this device.</Tx>
          </p>
        </div>
        <Button className='h-auto min-h-10 shrink-0 self-start whitespace-normal text-start lg:max-w-72' onClick={() => ai.mutate({ mode, context })} disabled={ai.isPending}>
          <Sparkles size={14} className='shrink-0' />
          {ai.isPending ? tx('Interpreting…') : tx('Generate: {mode}', { mode: tx(modeTitle).toLowerCase() })}
        </Button>
      </Card>

      {result.crisisSignal ? <CrisisResourceCard signal={result.crisisSignal} /> : null}

      <ModeSelector modes={modes} active={mode} onChange={setMode} />

      <Card className='space-y-4 border-[var(--color-panel-border)] bg-[var(--color-panel)] sm:p-6' aria-busy={ai.isPending}>
        <h2 className='font-heading text-2xl text-[var(--color-text-strong)]'>{tx(responseTitle)}</h2>
        {ai.isPending && !ai.partial ? <p role='status' className='animate-pulse text-sm text-[var(--color-muted)]'><Tx>Preparing your interpretation…</Tx></p> : null}
        {ai.isPending && ai.partial ? (
          <AIMarkdown className='rounded-[1.2rem] bg-[var(--color-surface-soft)] p-4 text-[var(--color-text)] sm:p-6'>{ai.partial}</AIMarkdown>
        ) : null}
        {ai.isError ? <p role='alert' className='text-sm text-[var(--color-danger-text)]'>{tx(ai.error.message)}{' '}<Tx>Use Generate to try again.</Tx></p> : null}
        {ai.data && !ai.isPending && !ai.isError ? (
          <>
            <AIMarkdown className='rounded-[1.2rem] bg-[var(--color-surface-soft)] p-4 text-[var(--color-text)] sm:p-6'>{ai.data}</AIMarkdown>
            <Button
              variant='secondary'
              disabled={savedFor === ai.data}
              onClick={() => {
                saveThought({
                  id: createId('thought'),
                  userId: 'local-user',
                  title: `${tx(result.testTitle)} · ${tx(responseTitle)}`,
                  content: ai.data,
                  sourceType: 'ai',
                  sourceId: result.id,
                  tags: [tx(responseTitle).toLowerCase()],
                  createdAt: new Date().toISOString(),
                });
                setSavedFor(ai.data);
              }}
            >
              {savedFor === ai.data ? <BookmarkCheck size={14} /> : <BookmarkPlus size={14} />}
              {savedFor === ai.data ? tx('Saved to your thoughts') : tx('Save interpretation')}
            </Button>
          </>
        ) : null}
      </Card>

      <AIChatBox key={result.id} context={context} />
    </div>
  );
}
