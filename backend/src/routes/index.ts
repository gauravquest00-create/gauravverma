import { Router } from 'express';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import projectRoutes from './project.routes';
import mediaRoutes from './media.routes';
import resumeRoutes from './resume.routes';
import settingsRoutes from './settings.routes';
import enquiryRoutes from './enquiry.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'gaurav-portfolio-backend' });
});

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/projects', projectRoutes);
router.use('/media', mediaRoutes);
router.use('/resume', resumeRoutes);
router.use('/settings', settingsRoutes);
router.use('/enquiries', enquiryRoutes);

export default router;
