import 'server-only';
import { NextResponse } from 'next/server';
import { createRateLimiter } from '@/utils/ai/rateLimit';
import { AIUnavailableError } from '@/utils/ai/groq';

const take = createRateLimiter({ limit: 12, windowMs: 60_000 });

function clientKey(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local';
}

/** Returns a 429 response when the caller is over the limit, otherwise null. */
export function limitRequest(request: Request) {
  const verdict = take(clientKey(request));
  if (verdict.allowed) return null;
  return NextResponse.json(
    { message: 'Too many AI requests in a short time. Wait a moment and try again.' },
    { status: 429, headers: { 'Retry-After': String(verdict.retryAfterSeconds) } },
  );
}

export function textStreamResponse(stream: ReadableStream<Uint8Array>) {
  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export function aiErrorResponse(error: unknown) {
  if (error instanceof AIUnavailableError) {
    return NextResponse.json({ message: error.message }, { status: 503 });
  }
  return NextResponse.json({ message: 'The AI service did not answer in time. Try again in a moment.' }, { status: 502 });
}
