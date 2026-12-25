import { NextResponse } from 'next/server';
import { chatRequestSchema } from '@/utils/ai/context';
import { aiErrorResponse, limitRequest, textStreamResponse } from '@/utils/ai/guard';
import { chatAboutResult } from '@/utils/ai/groq';
import { readJsonBody } from '@/utils/ai/readJsonBody';

export async function POST(request: Request) {
  const limited = limitRequest(request);
  if (limited) return limited;

  const parsed = chatRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== 'user') {
    return NextResponse.json({ message: 'That chat request was not valid.' }, { status: 400 });
  }

  try {
    return textStreamResponse(await chatAboutResult(parsed.data.context, parsed.data.messages, parsed.data.locale));
  } catch (error) {
    return aiErrorResponse(error);
  }
}
