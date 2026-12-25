import { describe, expect, it } from 'vitest';
import { createRateLimiter } from '@/utils/ai/rateLimit';
import { sseToText } from '@/utils/ai/sse';

describe('createRateLimiter', () => {
  it('blocks past the limit and frees up after the window', () => {
    const take = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(take('a', 0).allowed).toBe(true);
    expect(take('a', 100).allowed).toBe(true);
    expect(take('a', 200)).toEqual({ allowed: false, retryAfterSeconds: 1 });
    expect(take('b', 200).allowed).toBe(true);
    expect(take('a', 1001).allowed).toBe(true);
  });
});

describe('sseToText', () => {
  it('joins deltas even when events are split across chunks', async () => {
    const chunks = [
      'data: {"choices":[{"delta":{"content":"Hel"}}]}\n\nda',
      'ta: {"choices":[{"delta":{"content":"lo"}}]}\n\ndata: not json\n\n',
      'data: {"choices":[{"delta":{}}]}\n\ndata: [DONE]',
    ];
    const source = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
        controller.close();
      },
    });
    expect(await new Response(sseToText(source)).text()).toBe('Hello');
  });
});
