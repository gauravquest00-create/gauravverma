import { env } from '../config/env';

export async function triggerFrontendRevalidation(paths: string[] = ['/']): Promise<void> {
  try {
    await fetch(`${env.frontendUrl}/api/revalidate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': env.revalidateSecret
      },
      body: JSON.stringify({ paths })
    });
  } catch (err) {
    // Non-blocking: frontend may not be running during local seed/API-only tests
    console.warn('[Revalidate] Skipped frontend revalidation:', (err as Error).message);
  }
}
