'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import type { AIInterpretationMode } from '@/types/result';
import type { AIResultContext, ChatMessage } from '@/utils/ai/context';
import { useLocale } from '@/i18n/useLocale';

async function streamMessage(url: string, payload: unknown, onText: (text: string) => void) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(data.message ?? 'The AI request failed.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }

  text = (text + decoder.decode()).trim();
  if (!text) throw new Error('The AI service returned an empty answer.');
  return text;
}

/** `partial` holds the answer as it arrives; `data` is set once it is complete. */
export function useAIInterpretation() {
  const { locale } = useLocale();
  const [partial, setPartial] = useState('');
  const mutation = useMutation({
    mutationFn: ({ mode, context }: { mode: AIInterpretationMode; context: AIResultContext }) => {
      setPartial('');
      return streamMessage('/api/ai/interpret', { mode, context, locale }, setPartial);
    },
  });
  return { ...mutation, partial };
}

export function useAIChat() {
  const { locale } = useLocale();
  const [partial, setPartial] = useState('');
  const mutation = useMutation({
    mutationFn: ({ context, messages }: { context: AIResultContext; messages: ChatMessage[] }) => {
      setPartial('');
      return streamMessage('/api/ai/chat', { context, messages, locale }, setPartial);
    },
  });
  return { ...mutation, partial };
}
