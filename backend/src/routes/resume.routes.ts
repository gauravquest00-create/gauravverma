import { Router } from 'express';
import {
  deleteResume,
  getActiveResume,
  getResumeById,
  listResumes,
  setActiveResume,
  uploadResume
} from '../controllers/resume.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { pdfUpload } from '../middleware/upload.middleware';

const router = Router();

router.get('/active', getActiveResume);

router.get('/', requireAdminAuth, listResumes);
router.get('/:id', requireAdminAuth, getResumeById);
router.post('/upload', requireAdminAuth, requireCsrfProtection, pdfUpload.single('file'), uploadResume);
router.patch('/:id/activate', requireAdminAuth, requireCsrfProtection, setActiveResume);
router.delete('/:id', requireAdminAuth, requireCsrfProtection, deleteResume);

export default router;
