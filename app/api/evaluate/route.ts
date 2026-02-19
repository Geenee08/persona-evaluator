import { NextRequest, NextResponse } from 'next/server';
import { evaluateDesign } from '@/lib/evaluator';

const SUPPORTED_TYPES = {
  'image/jpeg': 'image/jpeg',
  'image/jpg': 'image/jpeg',
  'image/png': 'image/png',
  'image/webp': 'image/webp',
} as const;

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const image = formData.get('image') as File | null;
  const task = formData.get('task') as string | null;

  if (!image) {
    return NextResponse.json({ error: 'No image provided' }, { status: 400 });
  }
  if (!task || task.trim().length === 0) {
    return NextResponse.json({ error: 'No task description provided' }, { status: 400 });
  }

  const mediaType = SUPPORTED_TYPES[image.type as keyof typeof SUPPORTED_TYPES];
  if (!mediaType) {
    return NextResponse.json(
      { error: `Unsupported file type: ${image.type}. Use JPEG, PNG, or WebP.` },
      { status: 400 }
    );
  }

  const buffer = await image.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');

  try {
    const result = await evaluateDesign(base64, mediaType, task.trim());
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Evaluation failed';
    console.error('Evaluation error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
