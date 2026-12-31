import { Router } from 'express';
import {
  changePassword,
  getCsrfToken,
  getMe,
  login,
  logout,
  updateAccount
} from '../controllers/auth.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { loginRateLimiter } from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  changePasswordSchema,
  loginSchema,
  updateAccountSchema
} from '../validators/auth.validator';

const router = Router();

router.get('/csrf', getCsrfToken);
router.post('/login', loginRateLimiter, validateBody(loginSchema), login);
router.post('/logout', requireAdminAuth, requireCsrfProtection, logout);
router.get('/me', requireAdminAuth, getMe);
router.patch('/account', requireAdminAuth, requireCsrfProtection, validateBody(updateAccountSchema), updateAccount);
router.patch('/password', requireAdminAuth, requireCsrfProtection, validateBody(changePasswordSchema), changePassword);

export default router;
