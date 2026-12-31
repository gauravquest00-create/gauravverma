import { Router } from 'express';
import {
  assignMediaToProject,
  deleteMedia,
  getMediaById,
  listMedia,
  uploadMedia
} from '../controllers/media.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { imageUpload } from '../middleware/upload.middleware';

const router = Router();

router.get('/', requireAdminAuth, listMedia);
router.get('/:id', requireAdminAuth, getMediaById);
router.post('/upload', requireAdminAuth, requireCsrfProtection, imageUpload.single('file'), uploadMedia);
router.patch('/:id/assign', requireAdminAuth, requireCsrfProtection, assignMediaToProject);
router.delete('/:id', requireAdminAuth, requireCsrfProtection, deleteMedia);

export default router;
