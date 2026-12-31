import { Router } from 'express';
import {
  deleteEnquiry,
  getEnquiryById,
  listEnquiries,
  markEnquiryReadState,
  submitEnquiry
} from '../controllers/enquiry.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { enquiryRateLimiter } from '../middleware/rateLimit.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { enquiryCreateSchema } from '../validators/enquiry.validator';

const router = Router();

router.post('/public', enquiryRateLimiter, validateBody(enquiryCreateSchema), submitEnquiry);

router.get('/admin', requireAdminAuth, listEnquiries);
router.get('/admin/:id', requireAdminAuth, getEnquiryById);
router.patch('/admin/:id/read', requireAdminAuth, requireCsrfProtection, markEnquiryReadState);
router.delete('/admin/:id', requireAdminAuth, requireCsrfProtection, deleteEnquiry);

export default router;
