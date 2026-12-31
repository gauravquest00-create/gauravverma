import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getAdminProjectById,
  getAdminProjects,
  getPublicProjectBySlug,
  getPublicProjects,
  importProjectsJson,
  toggleProjectStatus,
  updateProject,
  updateProjectReadme,
  uploadProjectReadmeFile
} from '../controllers/project.controller';
import { requireAdminAuth, requireCsrfProtection } from '../middleware/auth.middleware';
import { markdownUpload } from '../middleware/upload.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  projectCreateSchema,
  projectUpdateSchema,
  readmeUpdateSchema
} from '../validators/project.validator';

const router = Router();

// Public routes
router.get('/public', getPublicProjects);
router.get('/public/:slug', getPublicProjectBySlug);

// Protected Admin routes
router.get('/admin', requireAdminAuth, getAdminProjects);
router.post('/admin/import', requireAdminAuth, requireCsrfProtection, importProjectsJson);
router.get('/admin/:id', requireAdminAuth, getAdminProjectById);
router.post('/admin', requireAdminAuth, requireCsrfProtection, validateBody(projectCreateSchema), createProject);
router.patch('/admin/:id', requireAdminAuth, requireCsrfProtection, validateBody(projectUpdateSchema), updateProject);
router.patch('/admin/:id/status', requireAdminAuth, requireCsrfProtection, toggleProjectStatus);
router.patch('/admin/:id/readme', requireAdminAuth, requireCsrfProtection, validateBody(readmeUpdateSchema), updateProjectReadme);
router.post(
  '/admin/:id/readme/upload',
  requireAdminAuth,
  requireCsrfProtection,
  markdownUpload.single('file'),
  uploadProjectReadmeFile
);
router.delete('/admin/:id', requireAdminAuth, requireCsrfProtection, deleteProject);

export default router;
