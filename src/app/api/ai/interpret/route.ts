import { NextResponse } from 'next/server';
import { interpretRequestSchema } from '@/utils/ai/context';
import { aiErrorResponse, limitRequest, textStreamResponse } from '@/utils/ai/guard';
import { interpretResult } from '@/utils/ai/groq';
import { readJsonBody } from '@/utils/ai/readJsonBody';

export async function POST(request: Request) {
  const limited = limitRequest(request);
  if (limited) return limited;

  const parsed = interpretRequestSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) {
    return NextResponse.json({ message: 'That request did not include a valid result to interpret.' }, { status: 400 });
  }

  try {
    return textStreamResponse(await interpretResult(parsed.data.context, parsed.data.mode, parsed.data.locale));
  } catch (error) {
    return aiErrorResponse(error);
  }
}
