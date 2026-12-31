import { Router } from 'express';
import { getDashboardOverview } from '../controllers/dashboard.controller';
import { requireAdminAuth } from '../middleware/auth.middleware';

const router = Router();
router.get('/overview', requireAdminAuth, getDashboardOverview);

export default router;
