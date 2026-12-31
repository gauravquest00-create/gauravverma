import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AdminUser } from '../models/AdminUser';
import { AuthenticatedRequest, CSRF_COOKIE_NAME } from '../middleware/auth.middleware';
import {
  clearSessionCookies,
  hashPassword,
  issueSessionCookies,
  verifyPassword
} from '../services/auth.service';
import { env } from '../config/env';

export async function getCsrfToken(req: Request, res: Response): Promise<void> {
  let token = req.cookies?.[CSRF_COOKIE_NAME];
  if (!token) {
    token = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false,
      secure: env.isProd,
      sameSite: env.isProd ? 'none' : 'lax',
      domain: env.cookieDomain,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/'
    });
  }
  res.json({ success: true, csrfToken: token });
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { identifier, password } = req.body as { identifier: string; password: string };
    const normalized = identifier.trim().toLowerCase();

    const admin = await AdminUser.findOne({
      $or: [{ username: normalized }, { email: normalized }]
    });

    if (!admin) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const valid = await verifyPassword(password, admin.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const { token, csrfToken } = issueSessionCookies(res, admin);

    res.json({
      success: true,
      token,
      csrfToken,
      admin: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearSessionCookies(res);
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  const admin = req.admin!;
  res.json({
    success: true,
    admin: {
      id: admin._id,
      username: admin.username,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt
    }
  });
}

export async function updateAccount(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email } = req.body as { name: string; email: string };
    const admin = await AdminUser.findByIdAndUpdate(
      req.admin!._id,
      { name, email: email.toLowerCase() },
      { new: true }
    ).select('-passwordHash');

    res.json({ success: true, admin });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string;
      newPassword: string;
    };

    const admin = await AdminUser.findById(req.admin!._id);
    if (!admin) {
      res.status(404).json({ success: false, message: 'Admin account not found' });
      return;
    }

    const valid = await verifyPassword(currentPassword, admin.passwordHash);
    if (!valid) {
      res.status(400).json({ success: false, message: 'Current password is incorrect' });
      return;
    }

    admin.passwordHash = await hashPassword(newPassword);
    await admin.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}
