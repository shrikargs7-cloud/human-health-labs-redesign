import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { CONFIG } from './config.js';

export type UserRole = 'admin' | 'dispatcher' | 'billing' | 'phlebo' | 'doctor';

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  name?: string;
  exp: number;
}

export type AdminTokenPayload = SessionPayload;

export interface AuthenticatedRequest extends Request {
  admin?: SessionPayload;
  session?: SessionPayload;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac('sha256', CONFIG.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', CONFIG.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.userId) {
      parsed.userId = parsed.email;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signAdminToken(payload: { email: string; role: string; userId?: string; name?: string }): string {
  return signSessionToken({
    userId: payload.userId || payload.email,
    email: payload.email,
    role: (payload.role as UserRole) || 'admin',
    name: payload.name,
  });
}

export const verifyAdminToken = verifySessionToken;

function extractToken(req: Request): string {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
  return bearerToken || queryToken;
}

function createRoleGuard(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    const verified = verifySessionToken(token);
    if (!verified) {
      res.status(401).json({ error: 'Invalid or expired session' });
      return;
    }
    if (!allowedRoles.includes(verified.role)) {
      res.status(403).json({ error: 'You do not have permission to access this resource' });
      return;
    }
    req.session = verified;
    req.admin = verified;
    next();
  };
}

export const requireAdmin = createRoleGuard(['admin', 'dispatcher', 'billing']);
export const requirePhlebo = createRoleGuard(['phlebo', 'admin']);
export const requireDoctor = createRoleGuard(['doctor', 'admin']);

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (record.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests, please wait a moment and try again.' });
      return;
    }

    record.count += 1;
    next();
  };
}
