import { Request, Response, NextFunction } from 'express';
import { Enquiry } from '../models/Enquiry';

export async function submitEnquiry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, subject, message, website } = req.body as {
      name: string;
      email: string;
      subject: string;
      message: string;
      website?: string;
    };

    if (website && website.trim().length > 0) {
      res.status(201).json({ success: true, message: 'Enquiry received.' });
      return;
    }

    const enquiry = await Enquiry.create({
      name,
      email,
      subject,
      message,
      ipAddress: req.ip || '',
      userAgent: req.header('user-agent') || ''
    });

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      id: enquiry._id
    });
  } catch (err) {
    next(err);
  }
}

export async function listEnquiries(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { filter } = req.query;
    const query: Record<string, unknown> = {};
    if (filter === 'unread') query.isRead = false;
    if (filter === 'read') query.isRead = true;

    const enquiries = await Enquiry.find(query).sort({ createdAt: -1 }).lean();
    res.json({ success: true, enquiries });
  } catch (err) {
    next(err);
  }
}

export async function getEnquiryById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const enquiry = await Enquiry.findById(req.params.id).lean();
    if (!enquiry) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }
    res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function markEnquiryReadState(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isRead = Boolean(req.body.isRead);
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { isRead },
      { new: true }
    );
    if (!enquiry) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }
    res.json({ success: true, enquiry });
  } catch (err) {
    next(err);
  }
}

export async function deleteEnquiry(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await Enquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Enquiry not found' });
      return;
    }
    res.json({ success: true, message: 'Enquiry deleted' });
  } catch (err) {
    next(err);
  }
}
