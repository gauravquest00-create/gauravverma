import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Project } from '../models/Project';
import { Enquiry } from '../models/Enquiry';
import { Media } from '../models/Media';
import { Resume } from '../models/Resume';

export async function getDashboardOverview(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalProjects,
      publishedProjects,
      featuredProjects,
      draftProjects,
      totalEnquiries,
      unreadEnquiries,
      totalMedia,
      activeResume,
      recentlyAdded,
      recentlyUpdated,
      recentEnquiries
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      Project.countDocuments({ featured: true, published: true }),
      Project.countDocuments({ published: false }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ isRead: false }),
      Media.countDocuments(),
      Resume.findOne({ isActive: true }).lean(),
      Project.find().sort({ createdAt: -1 }).limit(5).select('name slug categories featured published coverImage createdAt').lean(),
      Project.find().sort({ updatedAt: -1 }).limit(5).select('name slug categories featured published coverImage updatedAt').lean(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    res.json({
      success: true,
      metrics: {
        totalProjects,
        publishedProjects,
        featuredProjects,
        draftProjects,
        totalEnquiries,
        unreadEnquiries,
        totalMedia
      },
      activeResume,
      recentlyAdded,
      recentlyUpdated,
      recentEnquiries
    });
  } catch (err) {
    next(err);
  }
}
