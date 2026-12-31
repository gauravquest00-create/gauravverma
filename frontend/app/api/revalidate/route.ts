import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret');
  const expected = process.env.REVALIDATE_SECRET || 'dev-revalidate-secret';

  if (secret !== expected) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { paths?: string[] };
    const paths = Array.isArray(body.paths) && body.paths.length > 0 ? body.paths : ['/'];
    for (const p of paths) {
      revalidatePath(p);
    }
    return NextResponse.json({ success: true, revalidated: paths });
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request body' }, { status: 400 });
  }
}
