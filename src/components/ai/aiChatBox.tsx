'use client';

import { useEffect, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAIChat } from '@/hooks/useAiInterpretation';
import { cn } from '@/utils/cn';
import { AIMarkdown } from '@/components/ai/aiMarkdown';
import type { AIResultContext, ChatMessage } from '@/utils/ai/context';
import { useLocale } from '@/i18n/useLocale';
import { Tx } from '@/i18n/translated';

const starters = [
  'What should I pay attention to this week?',
  'Which part of this result is most worth talking to someone about?',
  'How could I tell if this is getting better?',
];

/** Keeps the request small: the server only ever sees the last few turns. */
const historyLimit = 10;

export function AIChatBox({ context }: { context: AIResultContext }) {
  const { tx } = useLocale();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const chat = useAIChat();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages.length, chat.isPending, chat.partial]);

  const send = (text: string) => {
    const content = text.trim();
    if (!content || chat.isPending) return;
    const next = [...messages, { role: 'user' as const, content }].slice(-historyLimit);
    setMessages(next);
    setInput('');
    chat.mutate(
      { context, messages: next },
      { onSuccess: (reply) => setMessages((prev) => [...prev, { role: 'assistant', content: reply }]) },
    );
  };

  return (
    <Card className='space-y-4 p-5'>
      <div className='space-y-1'>
        <h3 className='font-heading text-2xl text-[var(--color-text-strong)]'><Tx>Ask a follow-up</Tx></h3>
        <p className='text-xs text-[var(--color-muted)]'><Tx>{tx("The chat sees this result's summary and your messages, nothing else. Conversations are not stored.")}</Tx></p>
      </div>

      {messages.length ? (
        <div className='max-h-[28rem] space-y-3 overflow-y-auto pe-1'>
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                'min-w-0 max-w-[95%] rounded-2xl px-4 py-2.5 text-sm leading-6 sm:max-w-[85%]',
                message.role === 'user'
                  ? 'ms-auto bg-[var(--color-text-strong)] text-[var(--color-surface)]'
                  : 'bg-[var(--color-surface-soft)] text-[var(--color-text)]',
              )}
            >
              {message.role === 'assistant' ? <AIMarkdown>{message.content}</AIMarkdown> : <p className='whitespace-pre-wrap break-words'>{message.content}</p>}
            </div>
          ))}
          {chat.isPending ? (
            <div className='min-w-0 max-w-[95%] rounded-2xl bg-[var(--color-surface-soft)] px-4 py-2.5 text-sm leading-6 text-[var(--color-text)] sm:max-w-[85%]'>
              {chat.partial ? <AIMarkdown>{chat.partial}</AIMarkdown> : <span className='animate-pulse text-[var(--color-muted)]'>…</span>}
            </div>
          ) : null}
          <div ref={endRef} />
        </div>
      ) : (
        <div className='flex flex-wrap gap-2'>
          {starters.map((starter) => (
            <button
              key={starter}
              type='button'
              onClick={() => send(tx(starter))}
              className='rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-start text-sm text-[var(--color-text)] transition hover:border-[var(--color-primary)]/50'
            >
              {tx(starter)}
            </button>
          ))}
        </div>
      )}

      {chat.isError ? <p className='text-sm text-[var(--color-danger-text)]'>{tx(chat.error.message)}</p> : null}

      <form
        className='flex gap-2'
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
      >
        <input
          className='h-11 min-w-0 flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm outline-none focus:border-[var(--color-primary)]'
          placeholder={tx('Ask about this result…')}
          aria-label={tx('Ask about this result')}
          maxLength={1500}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <Button type='submit' disabled={!input.trim() || chat.isPending} aria-label={tx('Send')}>
          <SendHorizontal size={16} />
        </Button>
      </form>
    </Card>
  );
}
