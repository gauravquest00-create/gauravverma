import { Request, Response, NextFunction } from 'express';
import { SiteSettings } from '../models/SiteSettings';
import { triggerFrontendRevalidation } from '../services/revalidate.service';

export async function getPublicSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let settings = await SiteSettings.findOne({ key: 'primary' }).lean();
    if (!settings) {
      settings = (await SiteSettings.create({ key: 'primary' })).toObject();
    }
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: req.body },
      { new: true, upsert: true }
    );
    await triggerFrontendRevalidation(['/', '/contact', '/resume', '/architecture', '/tech-stack', '/builds', '/projects']);
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}
