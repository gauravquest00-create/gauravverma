import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`[API] GAURAV Backend listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[API] Startup failed:', err);
  process.exit(1);
});
