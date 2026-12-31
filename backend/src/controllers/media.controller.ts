import { Request, Response, NextFunction } from 'express';
import { Media } from '../models/Media';
import { Project } from '../models/Project';
import { deleteAsset, uploadBuffer } from '../services/cloudinary.service';
import { triggerFrontendRevalidation } from '../services/revalidate.service';

export async function listMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { kind } = req.query;
    const filter: Record<string, unknown> = {};
    if (kind && typeof kind === 'string' && kind !== 'all') {
      filter.kind = kind;
    }
    const items = await Media.find(filter)
      .populate('assignedProject', 'name slug')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function getMediaById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const media = await Media.findById(req.params.id)
      .populate('assignedProject', 'name slug')
      .lean();
    if (!media) {
      res.status(404).json({ success: false, message: 'Media item not found' });
      return;
    }
    res.json({ success: true, media });
  } catch (err) {
    next(err);
  }
}

export async function uploadMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No image file provided' });
      return;
    }

    const kind = (req.body.kind as 'cover' | 'screenshot' | 'profile' | 'general') || 'general';
    const title = (req.body.title as string)?.trim() || req.file.originalname;
    const projectId = (req.body.projectId as string) || null;
    const assignRole = (req.body.assignRole as 'cover' | 'gallery' | '') || '';

    const uploaded = await uploadBuffer(req.file.buffer, {
      subfolder: 'media',
      resourceType: 'image',
      originalName: req.file.originalname
    });

    const media = await Media.create({
      title,
      url: uploaded.url,
      publicId: uploaded.publicId,
      mimeType: req.file.mimetype,
      bytes: uploaded.bytes,
      width: uploaded.width,
      height: uploaded.height,
      kind,
      assignedProject: projectId || null
    });

    if (projectId && assignRole) {
      const project = await Project.findById(projectId);
      if (project) {
        if (assignRole === 'cover') {
          project.coverImage = media.url;
        } else if (assignRole === 'gallery') {
          if (!project.galleryImages.includes(media.url)) {
            project.galleryImages.push(media.url);
          }
        }
        await project.save();
        await triggerFrontendRevalidation(['/', '/projects', `/projects/${project.slug}`]);
      }
    }

    res.status(201).json({ success: true, media });
  } catch (err) {
    next(err);
  }
}

export async function assignMediaToProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { projectId, role } = req.body as { projectId: string; role: 'cover' | 'gallery' };
    const media = await Media.findById(req.params.id);
    if (!media) {
      res.status(404).json({ success: false, message: 'Media item not found' });
      return;
    }

    const project = await Project.findById(projectId);
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    if (role === 'cover') {
      project.coverImage = media.url;
      media.kind = 'cover';
    } else {
      if (!project.galleryImages.includes(media.url)) {
        project.galleryImages.push(media.url);
      }
      media.kind = 'screenshot';
    }

    media.assignedProject = project._id as typeof media.assignedProject;
    await Promise.all([project.save(), media.save()]);
    await triggerFrontendRevalidation(['/', '/projects', `/projects/${project.slug}`]);

    res.json({ success: true, media, project });
  } catch (err) {
    next(err);
  }
}

export async function deleteMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const media = await Media.findByIdAndDelete(req.params.id);
    if (!media) {
      res.status(404).json({ success: false, message: 'Media item not found' });
      return;
    }

    await deleteAsset(media.publicId, 'image');
    res.json({ success: true, message: 'Media deleted successfully' });
  } catch (err) {
    next(err);
  }
}
