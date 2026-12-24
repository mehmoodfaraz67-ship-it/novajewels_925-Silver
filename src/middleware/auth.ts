import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { and, count, eq, gte, isNotNull } from 'drizzle-orm';
import type { NextFunction, Request, Response } from 'express';
import { db, hasDatabaseConfigured } from '../db/index.ts';
import { adminSessions, adminUsers, loginAttempts } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export const SESSION_COOKIE_NAME = 'nvj_admin_session';
const STATELESS_TOKEN_PREFIX = 'nvj1.';
export const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password. Please try again.';
const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const SESSION_DURATION_DEFAULT_MS = 24 * 60 * 60 * 1000; // 24 hours
const SESSION_DURATION_REMEMBER_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Server-side session signing fallback in memory only (never written to disk or .env.example)
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

// In-memory rate limit fallback when PostgreSQL is not configured
const memoryLoginAttempts = new Map<string, number[]>();

export function getSessionSecret(): string {
  const explicit = process.env['SESSION_SECRET']?.trim();
  if (explicit) return explicit;
  // Derive a consistent server-side HMAC key from the configured env credential
  // so serverless cold starts (e.g. Vercel without SESSION_SECRET) preserve valid sessions.
  const envCred = process.env['ADMIN_PASSWORD_HASH']?.trim() || process.env['ADMIN_PASSWORD'] || '';
  if (envCred.length > 0) {
    return crypto
      .createHmac('sha256', 'novajewels-session-key-v1')
      .update(envCred)
      .digest('hex');
  }
  return EPHEMERAL_SECRET;
}

export function getConfiguredAdminEmail(): string {
  return (process.env['ADMIN_EMAIL'] || 'novajewels925@gmail.com').trim().toLowerCase();
}

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  name: string;
  role: string;
  sessionId?: number;
  csrfToken: string;
  authMethod: 'session' | 'firebase';
  lastLoginAt?: Date | null;
}

export interface AdminRequest extends Request {
  admin?: AuthenticatedAdmin;
}

function hashToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(rawToken)
    .digest('hex');
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = sha256Digest(a);
  const hashB = sha256Digest(b);
  return crypto.timingSafeEqual(hashA, hashB);
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function emitSessionCookie(res: Response, rawToken: string, maxAgeSeconds: number): void {
  const cookieValue = `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    rawToken
  )}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`;
  res.setHeader('Set-Cookie', cookieValue);
}

export function clearSessionCookie(res: Response): void {
  const cookieValue = `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`;
  res.setHeader('Set-Cookie', cookieValue);
}

export function verifyOriginOrCustomHeader(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (typeof customHeader === 'string' && customHeader.toLowerCase() === 'xmlhttprequest') {
    return true;
  }

  const origin = req.headers['origin'];
  if (typeof origin === 'string' && origin.trim()) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const forwardedHost =
        typeof req.headers['x-forwarded-host'] === 'string'
          ? req.headers['x-forwarded-host'].split(',')[0].trim().toLowerCase()
          : '';
      const host = (req.headers['host'] || '').toLowerCase();
      if (originHost && (originHost === forwardedHost || originHost === host)) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // Non-browser curl without Origin must explicitly send X-Requested-With on cookie mutations
  return false;
}

export async function isEnvPasswordConfigured(): Promise<boolean> {
  return Boolean(
    (process.env['ADMIN_PASSWORD_HASH'] && process.env['ADMIN_PASSWORD_HASH'].trim()) ||
      (process.env['ADMIN_PASSWORD'] && process.env['ADMIN_PASSWORD'].length > 0)
  );
}

export async function isFirstRunSetupRequired(): Promise<boolean> {
  if (await isEnvPasswordConfigured()) {
    return false;
  }
  if (!hasDatabaseConfigured()) {
    return false;
  }
  try {
    const [row] = await db
      .select({ total: count() })
      .from(adminUsers)
      .where(isNotNull(adminUsers.passwordHash));
    return Number(row?.total || 0) === 0;
  } catch (err) {
    console.error('Failed to check admin setup state:', err);
    return false;
  }
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

async function verifyPasswordAgainstHash(plain: string, storedHash: string): Promise<boolean> {
  if (
    storedHash.startsWith('$2a$') ||
    storedHash.startsWith('$2b$') ||
    storedHash.startsWith('$2y$')
  ) {
    return bcrypt.compare(plain, storedHash);
  }
  if (storedHash.startsWith('scrypt:')) {
    const parts = storedHash.split(':');
    if (parts.length !== 3) return false;
    const [, saltHex, hashHex] = parts;
    const derived = crypto.scryptSync(plain, Buffer.from(saltHex, 'hex'), 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  return false;
}

function getMemoryRecentFailures(key: string, cutoffMs: number): number[] {
  const recent = (memoryLoginAttempts.get(key) || []).filter((ts) => ts >= cutoffMs);
  if (recent.length > 0) memoryLoginAttempts.set(key, recent);
  else memoryLoginAttempts.delete(key);
  return recent;
}

export async function checkLoginRateLimit(ip: string, email: string): Promise<{ blocked: boolean; retryAfterSec: number }> {
  const cutoffMs = Date.now() - RATE_LIMIT_WINDOW_MS;
  const since = new Date(cutoffMs);
  const ipKey = `ip:${ip}`;
  const emailKey = `email:${email.toLowerCase()}`;

  if (!hasDatabaseConfigured()) {
    const maxFails = Math.max(
      getMemoryRecentFailures(ipKey, cutoffMs).length,
      getMemoryRecentFailures(emailKey, cutoffMs).length
    );
    if (maxFails >= MAX_FAILED_ATTEMPTS) {
      return { blocked: true, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) };
    }
    return { blocked: false, retryAfterSec: 0 };
  }

  try {
    const [ipFails] = await db
      .select({ total: count() })
      .from(loginAttempts)
      .where(
        and(
          eq(loginAttempts.key, ipKey),
          eq(loginAttempts.succeeded, false),
          gte(loginAttempts.createdAt, since)
        )
      );

    const [emailFails] = await db
      .select({ total: count() })
      .from(loginAttempts)
      .where(
        and(
          eq(loginAttempts.key, emailKey),
          eq(loginAttempts.succeeded, false),
          gte(loginAttempts.createdAt, since)
        )
      );

    const maxFails = Math.max(Number(ipFails?.total || 0), Number(emailFails?.total || 0));
    if (maxFails >= MAX_FAILED_ATTEMPTS) {
      return { blocked: true, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) };
    }
    return { blocked: false, retryAfterSec: 0 };
  } catch (err) {
    console.error('Rate limit check error:', err);
    return { blocked: false, retryAfterSec: 0 };
  }
}

export async function recordLoginAttempt(ip: string, email: string, succeeded: boolean): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const ipKey = `ip:${ip}`;
  const emailKey = `email:${normalizedEmail}`;

  if (!hasDatabaseConfigured()) {
    const cutoffMs = Date.now() - RATE_LIMIT_WINDOW_MS;
    if (succeeded) {
      memoryLoginAttempts.delete(emailKey);
    } else {
      const now = Date.now();
      memoryLoginAttempts.set(ipKey, [...getMemoryRecentFailures(ipKey, cutoffMs), now]);
      memoryLoginAttempts.set(emailKey, [...getMemoryRecentFailures(emailKey, cutoffMs), now]);
    }
    return;
  }

  try {
    await db.insert(loginAttempts).values([
      { key: ipKey, ipAddress: ip, email: normalizedEmail, succeeded },
      { key: emailKey, ipAddress: ip, email: normalizedEmail, succeeded },
    ]);
    if (succeeded) {
      await db
        .delete(loginAttempts)
        .where(and(eq(loginAttempts.email, normalizedEmail), eq(loginAttempts.succeeded, false)));
    }
  } catch (err) {
    console.error('Failed to record login attempt:', err);
  }
}

export async function verifyAdminCredentials(
  inputEmail: string,
  inputPassword: string
): Promise<{ ok: boolean; adminUser?: typeof adminUsers.$inferSelect }> {
  const configuredEmail = getConfiguredAdminEmail();
  const normalizedInputEmail = inputEmail.trim().toLowerCase();

  if (!timingSafeEqualStrings(normalizedInputEmail, configuredEmail)) {
    return { ok: false };
  }

  const envHash = process.env['ADMIN_PASSWORD_HASH']?.trim();
  const envPlain = process.env['ADMIN_PASSWORD'];

  let passwordMatched = false;

  if (envHash) {
    // Environment bcrypt/scrypt hash always takes highest precedence
    passwordMatched = await verifyPasswordAgainstHash(inputPassword, envHash);
  } else if (typeof envPlain === 'string' && envPlain.length > 0) {
    // Support literal ADMIN_PASSWORD from server environment (preserving $ and special characters verbatim)
    passwordMatched = timingSafeEqualStrings(inputPassword, envPlain);
  } else if (hasDatabaseConfigured()) {
    // Fallback to DB-stored bcrypt hash from first-run admin setup
    const [existing] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, configuredEmail));
    if (existing?.passwordHash) {
      passwordMatched = await verifyPasswordAgainstHash(inputPassword, existing.passwordHash);
    }
  }

  if (!passwordMatched) {
    return { ok: false };
  }

  const now = new Date();
  if (!hasDatabaseConfigured()) {
    return {
      ok: true,
      adminUser: {
        id: 1,
        uid: `admin:${configuredEmail}`,
        email: configuredEmail,
        name: 'Nova Jewels Admin',
        role: 'admin',
        passwordHash: null,
        lastLoginAt: now,
        createdAt: now,
        updatedAt: now,
      },
    };
  }

  // Upsert admin user row in DB and update lastLoginAt
  const [user] = await db
    .insert(adminUsers)
    .values({
      uid: `admin:${configuredEmail}`,
      email: configuredEmail,
      name: 'Nova Jewels Admin',
      role: 'admin',
      lastLoginAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: adminUsers.email,
      set: {
        lastLoginAt: now,
        updatedAt: now,
      },
    })
    .returning();

  return { ok: true, adminUser: user };
}

interface StatelessSessionPayload {
  e: string;
  n: string;
  r: string;
  c: string;
  x: number;
  l: string;
}

function signStatelessToken(payload: StatelessSessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = hashToken(`${STATELESS_TOKEN_PREFIX}${encoded}`);
  return `${STATELESS_TOKEN_PREFIX}${encoded}.${sig}`;
}

function verifyStatelessToken(rawToken: string): StatelessSessionPayload | null {
  if (!rawToken.startsWith(STATELESS_TOKEN_PREFIX)) return null;
  const body = rawToken.slice(STATELESS_TOKEN_PREFIX.length);
  const dotIdx = body.lastIndexOf('.');
  if (dotIdx === -1) return null;
  const encoded = body.slice(0, dotIdx);
  const sig = body.slice(dotIdx + 1);
  if (!encoded || !sig) return null;
  const expectedSig = hashToken(`${STATELESS_TOKEN_PREFIX}${encoded}`);
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as StatelessSessionPayload;
    if (!parsed || typeof parsed.e !== 'string' || typeof parsed.x !== 'number') return null;
    if (parsed.x <= Date.now()) return null;
    if (!timingSafeEqualStrings(parsed.e.toLowerCase(), getConfiguredAdminEmail())) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function createAdminSession(
  adminUserId: number,
  email: string,
  rememberMe: boolean,
  req: Request
): Promise<{ rawToken: string; csrfToken: string; maxAgeSeconds: number; expiresAt: Date }> {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const durationMs = rememberMe ? SESSION_DURATION_REMEMBER_MS : SESSION_DURATION_DEFAULT_MS;
  const maxAgeSeconds = Math.floor(durationMs / 1000);
  const expiresAt = new Date(Date.now() + durationMs);

  if (!hasDatabaseConfigured()) {
    const rawToken = signStatelessToken({
      e: email,
      n: 'Nova Jewels Admin',
      r: 'admin',
      c: csrfToken,
      x: expiresAt.getTime(),
      l: new Date().toISOString(),
    });
    return { rawToken, csrfToken, maxAgeSeconds, expiresAt };
  }

  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);

  await db.insert(adminSessions).values({
    tokenHash,
    adminUserId,
    email,
    csrfToken,
    rememberMe,
    ipAddress: getClientIp(req),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
    expiresAt,
  });

  return { rawToken, csrfToken, maxAgeSeconds, expiresAt };
}

export async function destroyAdminSessionByToken(rawToken: string): Promise<void> {
  if (!rawToken || rawToken.startsWith(STATELESS_TOKEN_PREFIX) || !hasDatabaseConfigured()) return;
  try {
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(rawToken)));
  } catch (err) {
    console.error('Failed to destroy session:', err);
  }
}

export async function resolveSessionFromRequest(req: Request): Promise<AuthenticatedAdmin | null> {
  // 1. Check HttpOnly Cookie session (primary admin panel auth)
  const cookies = parseCookies(req.headers['cookie']);
  const rawCookieToken = cookies[SESSION_COOKIE_NAME];

  if (rawCookieToken) {
    if (rawCookieToken.startsWith(STATELESS_TOKEN_PREFIX)) {
      const payload = verifyStatelessToken(rawCookieToken);
      if (!payload) return null;
      return {
        id: 1,
        email: payload.e,
        name: payload.n,
        role: payload.r,
        csrfToken: payload.c,
        authMethod: 'session',
        lastLoginAt: payload.l ? new Date(payload.l) : null,
      };
    }

    if (!hasDatabaseConfigured()) return null;

    try {
      const tokenHash = hashToken(rawCookieToken);
      const rows = await db
        .select({
          sessionId: adminSessions.id,
          csrfToken: adminSessions.csrfToken,
          expiresAt: adminSessions.expiresAt,
          userId: adminUsers.id,
          email: adminUsers.email,
          name: adminUsers.name,
          role: adminUsers.role,
          lastLoginAt: adminUsers.lastLoginAt,
        })
        .from(adminSessions)
        .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
        .where(eq(adminSessions.tokenHash, tokenHash));

      const row = rows[0];
      if (!row) return null;

      if (new Date(row.expiresAt).getTime() <= Date.now()) {
        await db.delete(adminSessions).where(eq(adminSessions.id, row.sessionId));
        return null;
      }

      return {
        id: row.userId,
        email: row.email,
        name: row.name,
        role: row.role,
        sessionId: row.sessionId,
        csrfToken: row.csrfToken,
        authMethod: 'session',
        lastLoginAt: row.lastLoginAt,
      };
    } catch (err) {
      console.error('Session lookup error:', err);
      return null;
    }
  }

  // 2. Check Authorization: Bearer <Firebase ID Token> (strictly allowlisted to ADMIN_EMAIL)
  const authHeader = req.headers['authorization'];
  if (adminAuth && authHeader && authHeader.startsWith('Bearer ')) {
    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) return null;
    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      const tokenEmail = (decoded.email || '').trim().toLowerCase();
      if (!decoded.email_verified || !timingSafeEqualStrings(tokenEmail, getConfiguredAdminEmail())) {
        return null;
      }
      const now = new Date();
      const [user] = await db
        .insert(adminUsers)
        .values({
          uid: decoded.uid,
          email: tokenEmail,
          name: decoded.name || 'Nova Jewels Admin',
          role: 'admin',
          lastLoginAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: adminUsers.email,
          set: { lastLoginAt: now, updatedAt: now },
        })
        .returning();

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        csrfToken: '',
        authMethod: 'firebase',
        lastLoginAt: user.lastLoginAt,
      };
    } catch {
      return null;
    }
  }

  return null;
}

export const requireAdminAuth = async (
  req: AdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const admin = await resolveSessionFromRequest(req);
  if (!admin) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to continue.' });
    return;
  }

  // Enforce CSRF protection on cookie-authenticated mutations
  const method = req.method.toUpperCase();
  if (
    admin.authMethod === 'session' &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
  ) {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: 'Forbidden: Invalid request origin.' });
      return;
    }
    const headerCsrf = String(req.headers['x-csrf-token'] || '');
    if (!headerCsrf || !timingSafeEqualStrings(headerCsrf, admin.csrfToken)) {
      res.status(403).json({ error: 'Forbidden: Invalid CSRF token.' });
      return;
    }
  }

  req.admin = admin;
  next();
};
