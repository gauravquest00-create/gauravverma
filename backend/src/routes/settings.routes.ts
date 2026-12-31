import { Router } from 'express';
import { getPublicSettings, updateSettings } from '../controllers/settings.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { settingsUpdateSchema } from '../validators/settings.validator';

const router = Router();

router.get('/', getPublicSettings);
router.patch('/', requireAdminAuth, requireCsrfProtection, validateBody(settingsUpdateSchema), updateSettings);

export default router;
