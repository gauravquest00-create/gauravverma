import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { seedAdminUser, seedProjects, seedSiteSettings } from './projects.seed';

async function run(): Promise<void> {
  try {
    await connectDatabase();
    await seedAdminUser();
    await seedSiteSettings();
    await seedProjects();
    console.log('[Seed] All seed operations completed cleanly.');
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
