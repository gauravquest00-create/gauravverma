import { Request, Response, NextFunction } from 'express';
import { Resume } from '../models/Resume';
import { deleteAsset, uploadBuffer } from '../services/cloudinary.service';
import { triggerFrontendRevalidation } from '../services/revalidate.service';

export async function getActiveResume(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resume = await Resume.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, resume: resume || null });
  } catch (err) {
    next(err);
  }
}

export async function listResumes(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resumes = await Resume.find().sort({ isActive: -1, createdAt: -1 }).lean();
    res.json({ success: true, resumes });
  } catch (err) {
    next(err);
  }
}

export async function getResumeById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resume = await Resume.findById(req.params.id).lean();
    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume version not found' });
      return;
    }
    res.json({ success: true, resume });
  } catch (err) {
    next(err);
  }
}

export async function uploadResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No PDF file uploaded' });
      return;
    }

    const title = (req.body.title as string)?.trim() || 'Gaurav Verma Resume';
    const version = (req.body.version as string)?.trim() || `v${new Date().toISOString().slice(0, 10)}`;
    const notes = (req.body.notes as string)?.trim() || '';
    const makeActive = req.body.isActive !== 'false';

    const uploaded = await uploadBuffer(req.file.buffer, {
      subfolder: 'resumes',
      resourceType: 'raw',
      originalName: req.file.originalname
    });

    if (makeActive) {
      await Resume.updateMany({}, { isActive: false });
    }

    const resume = await Resume.create({
      title,
      version,
      fileName: req.file.originalname,
      url: uploaded.url,
      publicId: uploaded.publicId,
      bytes: uploaded.bytes,
      isActive: makeActive,
      notes
    });

    await triggerFrontendRevalidation(['/', '/resume']);
    res.status(201).json({ success: true, resume });
  } catch (err) {
    next(err);
  }
}

export async function setActiveResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const target = await Resume.findById(req.params.id);
    if (!target) {
      res.status(404).json({ success: false, message: 'Resume version not found' });
      return;
    }

    await Resume.updateMany({}, { isActive: false });
    target.isActive = true;
    await target.save();

    await triggerFrontendRevalidation(['/', '/resume']);
    res.json({ success: true, resume: target });
  } catch (err) {
    next(err);
  }
}

export async function deleteResume(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resume = await Resume.findByIdAndDelete(req.params.id);
    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume version not found' });
      return;
    }

    await deleteAsset(resume.publicId, 'raw');

    if (resume.isActive) {
      const latest = await Resume.findOne().sort({ createdAt: -1 });
      if (latest) {
        latest.isActive = true;
        await latest.save();
      }
    }

    await triggerFrontendRevalidation(['/', '/resume']);
    res.json({ success: true, message: 'Resume version deleted' });
  } catch (err) {
    next(err);
  }
}
