import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AdminUser, IAdminUser } from '../models/AdminUser';

export const SESSION_COOKIE_NAME = 'gv_admin_session';
export const CSRF_COOKIE_NAME = 'gv_csrf_token';

export interface AuthenticatedRequest extends Request {
  admin?: IAdminUser;
}

interface TokenPayload {
  sub: string;
  username: string;
  role: string;
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const candidate = authHeader.slice(7).trim();
    return candidate || null;
  }
  return null;
}

export async function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractBearerToken(req) || req.cookies?.[SESSION_COOKIE_NAME];
    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const admin = await AdminUser.findById(decoded.sub).select('-passwordHash');
    if (!admin) {
      res.status(401).json({ success: false, message: 'Session invalid or expired' });
      return;
    }

    req.admin = admin;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired session token' });
  }
}

export function requireCsrfProtection(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    next();
    return;
  }

  // Cross-domain Bearer token requests are immune to ambient cookie CSRF
  if (extractBearerToken(req)) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.header('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    res.status(403).json({ success: false, message: 'Invalid or missing CSRF token' });
    return;
  }

  next();
}
