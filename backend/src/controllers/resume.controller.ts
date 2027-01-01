import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { Resume } from '../models/Resume';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { deleteAsset, uploadBuffer } from '../services/cloudinary.service';
import { triggerFrontendRevalidation } from '../services/revalidate.service';

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function safePdfFileName(fileName?: string, version?: string): string {
  const raw = (fileName || `Gaurav_Verma_Resume_${version || 'latest'}.pdf`)
    .replace(/[^a-zA-Z0-9._-]/g, '_');
  return raw.toLowerCase().endsWith('.pdf') ? raw : `${raw}.pdf`;
}

async function fetchRemotePdfBuffer(url: string): Promise<Buffer | null> {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const arr = await resp.arrayBuffer();
    return Buffer.from(arr);
  } catch {
    return null;
  }
}

async function streamResumeFile(
  resume: { url: string; publicId?: string; fileName?: string; version?: string },
  disposition: 'inline' | 'attachment',
  res: Response
): Promise<void> {
  const fileName = safePdfFileName(resume.fileName, resume.version);

  // Allow cross-origin iframe embedding for inline preview
  if (disposition === 'inline') {
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', 'frame-ancestors *');
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${disposition}; filename="${fileName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

  // 1) Local filesystem fallback
  if (resume.publicId?.startsWith('local/')) {
    const rel = resume.publicId.replace(/^local\//, '');
    const fullPath = path.join(LOCAL_UPLOAD_DIR, rel);
    if (!fs.existsSync(fullPath)) {
      res.status(404).json({ success: false, message: 'Resume file not found on server' });
      return;
    }
    const buf = fs.readFileSync(fullPath);
    res.setHeader('Content-Length', String(buf.length));
    res.status(200).send(buf);
    return;
  }

  // 2) Try direct stored URL first
  let pdfBuffer = resume.url ? await fetchRemotePdfBuffer(resume.url) : null;

  // 3) Fallback: Cloudinary signed URLs for restricted/private raw PDFs
  if (!pdfBuffer && isCloudinaryConfigured && resume.publicId) {
    const candidates: string[] = [];
    try {
      candidates.push(
        cloudinary.utils.private_download_url(resume.publicId, 'pdf', {
          resource_type: 'raw',
          type: 'upload',
          expires_at: Math.floor(Date.now() / 1000) + 300
        })
      );
    } catch {
      // ignore
    }
    try {
      candidates.push(
        cloudinary.utils.private_download_url(resume.publicId, '', {
          resource_type: 'raw',
          type: 'upload',
          expires_at: Math.floor(Date.now() / 1000) + 300
        })
      );
    } catch {
      // ignore
    }
    try {
      candidates.push(
        cloudinary.url(resume.publicId, {
          resource_type: 'raw',
          type: 'upload',
          sign_url: true,
          secure: true
        })
      );
    } catch {
      // ignore
    }
    try {
      candidates.push(
        cloudinary.url(resume.publicId, {
          resource_type: 'image',
          format: 'pdf',
          sign_url: true,
          secure: true
        })
      );
    } catch {
      // ignore
    }

    for (const candidateUrl of candidates) {
      if (!candidateUrl) continue;
      pdfBuffer = await fetchRemotePdfBuffer(candidateUrl);
      if (pdfBuffer && pdfBuffer.length > 0) break;
    }
  }

  if (!pdfBuffer || pdfBuffer.length === 0) {
    res.status(502).json({
      success: false,
      message:
        'Unable to retrieve PDF from storage. If using Cloudinary, enable "Allow delivery of PDF and ZIP files" in Cloudinary Settings → Security.'
    });
    return;
  }

  res.setHeader('Content-Length', String(pdfBuffer.length));
  res.status(200).send(pdfBuffer);
}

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

export async function viewActiveResume(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resume = await Resume.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean();
    if (!resume) {
      res.status(404).json({ success: false, message: 'No active resume found' });
      return;
    }
    await streamResumeFile(resume, 'inline', res);
  } catch (err) {
    next(err);
  }
}

export async function downloadActiveResume(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resume = await Resume.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean();
    if (!resume) {
      res.status(404).json({ success: false, message: 'No active resume found' });
      return;
    }
    await streamResumeFile(resume, 'attachment', res);
  } catch (err) {
    next(err);
  }
}

export async function viewResumeById(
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
    await streamResumeFile(resume, 'inline', res);
  } catch (err) {
    next(err);
  }
}

export async function downloadResumeById(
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
    await streamResumeFile(resume, 'attachment', res);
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
