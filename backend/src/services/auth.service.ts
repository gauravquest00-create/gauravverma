import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Response } from 'express';
import { env } from '../config/env';
import { IAdminUser } from '../models/AdminUser';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from '../middleware/auth.middleware';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function issueSessionCookies(
  res: Response,
  admin: IAdminUser
): { token: string; csrfToken: string } {
  const token = jwt.sign(
    { sub: String(admin._id), username: admin.username, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );

  const csrfToken = crypto.randomBytes(32).toString('hex');
  const maxAge = 7 * 24 * 60 * 60 * 1000;

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    domain: env.cookieDomain,
    maxAge,
    path: '/'
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    domain: env.cookieDomain,
    maxAge,
    path: '/'
  });

  return { token, csrfToken };
}

export function clearSessionCookies(res: Response): void {
  const opts = {
    secure: env.isProd,
    sameSite: (env.isProd ? 'none' : 'lax') as 'none' | 'lax',
    domain: env.cookieDomain,
    path: '/'
  };
  res.clearCookie(SESSION_COOKIE_NAME, { ...opts, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...opts, httpOnly: false });
}
