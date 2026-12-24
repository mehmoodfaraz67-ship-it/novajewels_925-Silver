import express, { type Request, type Response } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, hasDatabaseConfigured } from '../db/index.ts';
import { adminUsers } from '../db/schema.ts';
import {
  DatabaseNotConfiguredError,
  createCategory,
  createProduct,
  createSaleCampaign,
  deleteCategory,
  deleteMediaUpload,
  deleteProduct,
  deleteSaleCampaign,
  ensureSeeded,
  getAllSettings,
  getDashboardStats,
  getMediaUploadById,
  getStorefrontSnapshot,
  importLegacyProducts,
  listAllCategoriesAdmin,
  listAllProductsAdmin,
  listAuditLogs,
  listMediaUploads,
  listSaleCampaigns,
  logAudit,
  saveMediaUpload,
  updateCategory,
  updateProduct,
  updateSaleCampaign,
  updateSetting,
} from '../db/storefrontService.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import {
  type AdminRequest,
  SESSION_COOKIE_NAME,
  INVALID_CREDENTIALS_MESSAGE,
  checkLoginRateLimit,
  clearSessionCookie,
  createAdminSession,
  destroyAdminSessionByToken,
  emitSessionCookie,
  getClientIp,
  getConfiguredAdminEmail,
  hashPassword,
  isEnvPasswordConfigured,
  isFirstRunSetupRequired,
  parseCookies,
  recordLoginAttempt,
  requireAdminAuth,
  resolveSessionFromRequest,
  timingSafeEqualStrings,
  verifyAdminCredentials,
  verifyOriginOrCustomHeader,
} from '../middleware/auth.ts';
import type { SiteSettingsMap } from '../types/admin.ts';

const safeUrlSchema = z
  .string()
  .min(1)
  .max(2000)
  .refine(
    (val) => {
      const trimmed = val.trim();
      if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
      try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must be a relative path or http/https URL.' }
  );

const productViewSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().min(1).max(120),
  image: safeUrlSchema,
  objectFit: z.enum(['cover', 'contain']).optional(),
  objectPosition: z.string().max(40).optional(),
  zoomScale: z.number().min(0.5).max(3).optional(),
});

const productSchema = z.object({
  id: z.string().max(120).optional(),
  sku: z.string().min(1).max(80),
  name: z.string().min(2).max(180),
  category: z.string().min(1).max(80),
  categoryLabel: z.string().max(80).optional(),
  genderCollection: z.enum(['Women', 'Men', 'Unisex']).or(z.string().max(40)).optional(),
  regularPrice: z.number().finite().positive().max(100_000_000),
  salePrice: z.number().finite().nonnegative().max(100_000_000).nullable().optional(),
  discountPercent: z.number().finite().min(0).max(95).optional(),
  stockQuantity: z.number().int().min(0).max(100_000).optional(),
  shortTag: z.string().max(60).optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  inStock: z.boolean().optional(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
  stoneType: z.string().max(80).optional(),
  material: z.string().max(120).optional(),
  description: z.string().min(2).max(4000),
  craftDetails: z.array(z.string().max(300)).max(30).optional(),
  sizes: z.array(z.string().max(80)).max(40).optional(),
  sizeLabel: z.string().max(80).optional(),
  image: safeUrlSchema,
  imageFit: z.enum(['cover', 'contain']).optional(),
  imagePosition: z.string().max(40).optional(),
  views: z.array(productViewSchema).max(20).optional(),
  specs: z
    .object({
      purity: z.string().max(200).optional(),
      plating: z.string().max(200).optional(),
      weightGrams: z.string().max(120).optional(),
      gemstone: z.string().max(200).optional(),
      dimensions: z.string().max(200).optional(),
      availableSizes: z.string().max(200).optional(),
      hallmark: z.string().max(200).optional(),
      careNote: z.string().max(600).optional(),
    })
    .optional(),
  sortOrder: z.number().int().min(-1000).max(10000).optional(),
});

const categorySchema = z.object({
  name: z.string().min(2).max(120),
  shortName: z.string().min(1).max(80).optional(),
  slug: z.string().max(80).optional(),
  subtitle: z.string().max(240).optional(),
  description: z.string().max(1000).optional(),
  image: safeUrlSchema,
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(-1000).max(10000).optional(),
});

const saleSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1000).optional(),
  bannerText: z.string().max(300).optional(),
  discountPercent: z.number().finite().min(0).max(90),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  productIds: z.array(z.string().max(120)).max(500).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(300),
  rememberMe: z.boolean().optional(),
});

const setupSchema = z.object({
  email: z.string().email().max(200),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters.')
    .max(300),
});

const ALLOWED_MEDIA_MIME: Record<string, 'image' | 'video'> = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/webp': 'image',
  'image/gif': 'image',
  'video/mp4': 'video',
  'video/webm': 'video',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 14 * 1024 * 1024; // 14 MB

function detectMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: GIF87a / GIF89a
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'image/gif';
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // MP4: ....ftyp
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') return 'video/mp4';
  // WebM: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return 'video/webm';
  }
  return null;
}

function sendError(res: Response, err: unknown, fallbackStatus = 400): void {
  if (err instanceof DatabaseNotConfiguredError) {
    res.status(503).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  if (message.toLowerCase().includes('not found')) {
    res.status(404).json({ error: message });
    return;
  }
  if (message.toLowerCase().includes('duplicate') || message.toLowerCase().includes('already exists')) {
    res.status(409).json({ error: message });
    return;
  }
  const pgCause = err as { code?: string; cause?: { code?: string } };
  const pgCode = pgCause?.code || pgCause?.cause?.code;
  if (pgCode === '23505') {
    res.status(409).json({ error: 'A record with that unique value (SKU or slug) already exists.' });
    return;
  }
  if (fallbackStatus >= 500) {
    console.error('[NovaJewels Admin API Error]', err);
    res.status(500).json({ error: 'A server error occurred. Please try again.' });
    return;
  }
  res.status(fallbackStatus).json({ error: message });
}

export function createAdminRouter(): express.Router {
  const router = express.Router();

  // Security headers for all admin/API responses
  router.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // ============================================
  // PUBLIC STOREFRONT & MEDIA
  // ============================================

  router.get('/storefront', async (_req: Request, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const data = await getStorefrontSnapshot();
      res.json({ ...data, dbConnected: hasDatabaseConfigured() });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.get('/media/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params['id'] || '').trim();
      if (!/^med_[a-f0-9]+$/i.test(id)) {
        res.status(400).json({ error: 'Invalid media ID.' });
        return;
      }
      const asset = await getMediaUploadById(id);
      if (!asset) {
        res.status(404).json({ error: 'Media not found.' });
        return;
      }
      const buf = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Content-Length', String(buf.length));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(buf);
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  // ============================================
  // ADMIN AUTHENTICATION
  // ============================================

  router.get('/admin/auth/status', async (_req: Request, res: Response) => {
    try {
      const setupRequired = await isFirstRunSetupRequired();
      const envConfigured = await isEnvPasswordConfigured();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        setupRequired,
        envConfigured,
        dbConnected: hasDatabaseConfigured(),
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/auth/setup', async (req: Request, res: Response) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: 'Forbidden: Invalid request origin.' });
      return;
    }

    try {
      const setupRequired = await isFirstRunSetupRequired();
      if (!setupRequired) {
        res.status(403).json({
          error: 'Admin credentials are already configured. Please use the login form.',
        });
        return;
      }

      const parsed = setupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input.' });
        return;
      }

      const configuredEmail = getConfiguredAdminEmail();
      if (!timingSafeEqualStrings(parsed.data.email.trim().toLowerCase(), configuredEmail)) {
        res.status(403).json({
          error: `Initial setup is restricted to the configured admin email (${configuredEmail}).`,
        });
        return;
      }

      const passwordHash = await hashPassword(parsed.data.password);
      const now = new Date();
      const [user] = await db
        .insert(adminUsers)
        .values({
          uid: `admin:${configuredEmail}`,
          email: configuredEmail,
          name: 'Nova Jewels Admin',
          role: 'admin',
          passwordHash,
          lastLoginAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: adminUsers.email,
          set: {
            passwordHash,
            lastLoginAt: now,
            updatedAt: now,
          },
        })
        .returning();

      const session = await createAdminSession(user.id, user.email, true, req);
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(user.email, 'setup', 'auth', String(user.id), 'Completed initial admin password setup');

      res.status(201).json({
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          authMethod: 'session',
          lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
        },
        csrfToken: session.csrfToken,
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/auth/login', async (req: Request, res: Response) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: 'Forbidden: Invalid request origin.' });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
      return;
    }

    const ip = getClientIp(req);
    const email = parsed.data.email.trim().toLowerCase();

    const rate = await checkLoginRateLimit(ip, email);
    if (rate.blocked) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    try {
      const result = await verifyAdminCredentials(email, parsed.data.password);
      if (!result.ok || !result.adminUser) {
        await recordLoginAttempt(ip, email, false);
        res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
        return;
      }

      await recordLoginAttempt(ip, email, true);
      const session = await createAdminSession(
        result.adminUser.id,
        result.adminUser.email,
        Boolean(parsed.data.rememberMe),
        req
      );
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(result.adminUser.email, 'login', 'auth', String(result.adminUser.id), 'Signed in to Admin Panel');

      res.json({
        user: {
          email: result.adminUser.email,
          name: result.adminUser.name,
          role: result.adminUser.role,
          authMethod: 'session',
          lastLoginAt: result.adminUser.lastLoginAt?.toISOString() ?? null,
        },
        csrfToken: session.csrfToken,
        dbConnected: hasDatabaseConfigured(),
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/auth/firebase-login', async (req: Request, res: Response) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: 'Forbidden: Invalid request origin.' });
      return;
    }
    if (!adminAuth) {
      res.status(503).json({ error: 'Google Sign-In is not configured on this server.' });
      return;
    }
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const rememberMe = Boolean(req.body?.rememberMe);
    if (!idToken) {
      res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
      return;
    }
    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      const tokenEmail = (decoded.email || '').trim().toLowerCase();
      if (
        !decoded.email_verified ||
        !timingSafeEqualStrings(tokenEmail, getConfiguredAdminEmail())
      ) {
        res.status(403).json({ error: 'This Google account is not authorized for admin access.' });
        return;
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

      const session = await createAdminSession(user.id, user.email, rememberMe, req);
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(user.email, 'login', 'auth', String(user.id), 'Signed in via Google Authentication');

      res.json({
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          authMethod: 'session',
          lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
        },
        csrfToken: session.csrfToken,
      });
    } catch {
      res.status(401).json({ error: 'Unable to verify Google Sign-In. Please try again.' });
    }
  });

  router.post('/admin/auth/logout', async (req: Request, res: Response) => {
    const cookies = parseCookies(req.headers['cookie']);
    const rawToken = cookies[SESSION_COOKIE_NAME];
    if (rawToken) {
      await destroyAdminSessionByToken(rawToken);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  router.get('/admin/auth/me', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const admin = await resolveSessionFromRequest(req);
    if (!admin) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({
      user: {
        email: admin.email,
        name: admin.name,
        role: admin.role,
        authMethod: admin.authMethod,
        lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
      },
      csrfToken: admin.csrfToken,
      dbConnected: hasDatabaseConfigured(),
    });
  });

  // ============================================
  // PROTECTED ADMIN CRUD ENDPOINTS
  // ============================================

  router.use('/admin', requireAdminAuth);

  router.get('/admin/dashboard', async (_req: AdminRequest, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const data = await getDashboardStats();
      res.json({ ...data, dbConnected: hasDatabaseConfigured() });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.get('/admin/audit-logs', async (req: AdminRequest, res: Response) => {
    try {
      const limit = Number(req.query['limit'] || 60);
      const logs = await listAuditLogs(Number.isFinite(limit) ? limit : 60);
      res.json({ logs });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  // Products CRUD
  router.get('/admin/products', async (_req: AdminRequest, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const items = await listAllProductsAdmin();
      res.json({ products: items });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/products', async (req: AdminRequest, res: Response) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }
    try {
      const created = await createProduct(parsed.data, req.admin!.email);
      res.status(201).json({ product: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.put('/admin/products/:id', async (req: AdminRequest, res: Response) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
      return;
    }
    try {
      const id = String(req.params['id'] || '');
      const updated = await updateProduct(id, parsed.data, req.admin!.email);
      res.json({ product: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.delete('/admin/products/:id', async (req: AdminRequest, res: Response) => {
    try {
      const id = String(req.params['id'] || '');
      await deleteProduct(id, req.admin!.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Categories CRUD
  router.get('/admin/categories', async (_req: AdminRequest, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const items = await listAllCategoriesAdmin();
      res.json({ categories: items });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/categories', async (req: AdminRequest, res: Response) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }
    try {
      const created = await createCategory(parsed.data, req.admin!.email);
      res.status(201).json({ category: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.put('/admin/categories/:id', async (req: AdminRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const parsed = categorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }
    try {
      const updated = await updateCategory(id, parsed.data, req.admin!.email);
      res.json({ category: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.delete('/admin/categories/:id', async (req: AdminRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    try {
      await deleteCategory(id, req.admin!.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Sales & Discounts CRUD
  router.get('/admin/sales', async (_req: AdminRequest, res: Response) => {
    try {
      const sales = await listSaleCampaigns();
      res.json({ sales });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post('/admin/sales', async (req: AdminRequest, res: Response) => {
    const parsed = saleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid sale campaign.' });
      return;
    }
    try {
      const created = await createSaleCampaign(parsed.data, req.admin!.email);
      res.status(201).json({ sale: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.put('/admin/sales/:id', async (req: AdminRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid campaign ID.' });
      return;
    }
    const parsed = saleSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid sale campaign.' });
      return;
    }
    try {
      const updated = await updateSaleCampaign(id, parsed.data, req.admin!.email);
      res.json({ sale: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  router.delete('/admin/sales/:id', async (req: AdminRequest, res: Response) => {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid campaign ID.' });
      return;
    }
    try {
      await deleteSaleCampaign(id, req.admin!.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Site Settings
  router.get('/admin/settings', async (_req: AdminRequest, res: Response) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const settings = await getAllSettings();
      res.json({ settings });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.put('/admin/settings/:key', async (req: AdminRequest, res: Response) => {
    const key = String(req.params['key'] || '') as keyof SiteSettingsMap;
    if (!['homepage', 'branding', 'content', 'contact', 'seo'].includes(key)) {
      res.status(400).json({ error: 'Unknown settings group.' });
      return;
    }
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      res.status(400).json({ error: 'Settings payload must be a JSON object.' });
      return;
    }
    try {
      const settings = await updateSetting(
        key,
        req.body as Record<string, unknown>,
        req.admin!.email
      );
      res.json({ settings });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Media Uploads (persistent in PostgreSQL)
  router.get('/admin/media', async (_req: AdminRequest, res: Response) => {
    try {
      const media = await listMediaUploads();
      res.json({ media });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.post(
    '/admin/media',
    express.json({ limit: '22mb' }),
    async (req: AdminRequest, res: Response) => {
      try {
        const filename = typeof req.body?.filename === 'string' ? req.body.filename : 'upload';
        const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
        const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
        if (!match) {
          res.status(400).json({ error: 'Invalid file upload format.' });
          return;
        }
        const declaredMime = match[1].toLowerCase();
        const base64Clean = match[2].replace(/\s+/g, '');
        const buf = Buffer.from(base64Clean, 'base64');

        // Reject SVG/HTML and verify actual magic bytes
        const detectedMime = detectMimeFromMagicBytes(buf);
        if (!detectedMime || !ALLOWED_MEDIA_MIME[detectedMime]) {
          res.status(400).json({
            error: 'Unsupported file type. Allowed formats: JPG, JPEG, PNG, WebP, GIF, MP4, WebM.',
          });
          return;
        }
        if (declaredMime !== detectedMime && !(declaredMime === 'image/jpg' && detectedMime === 'image/jpeg')) {
          // Strict MIME mismatch rejection except jpg/jpeg alias
          if (ALLOWED_MEDIA_MIME[declaredMime] !== ALLOWED_MEDIA_MIME[detectedMime]) {
            res.status(400).json({ error: 'File content does not match declared file type.' });
            return;
          }
        }

        const kind = ALLOWED_MEDIA_MIME[detectedMime];
        const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (buf.length > maxBytes) {
          res.status(400).json({
            error:
              kind === 'video'
                ? 'Video file exceeds the 14 MB maximum size.'
                : 'Image file exceeds the 5 MB maximum size.',
          });
          return;
        }

        const asset = await saveMediaUpload({
          filename,
          mimeType: detectedMime,
          dataBase64: buf.toString('base64'),
          sizeBytes: buf.length,
          uploadedBy: req.admin!.email,
        });
        res.status(201).json({ asset });
      } catch (err) {
        sendError(res, err, 400);
      }
    }
  );

  router.delete('/admin/media/:id', async (req: AdminRequest, res: Response) => {
    try {
      const id = String(req.params['id'] || '');
      await deleteMediaUpload(id, req.admin!.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Safe additive migration from legacy browser localStorage
  router.post('/admin/migrate-local', async (req: AdminRequest, res: Response) => {
    const rawItems = Array.isArray(req.body?.products) ? req.body.products : [];
    const validItems = [];
    for (const raw of rawItems) {
      const parsed = productSchema.safeParse(raw);
      if (parsed.success) validItems.push(parsed.data);
    }
    try {
      const result = await importLegacyProducts(validItems, req.admin!.email);
      res.json(result);
    } catch (err) {
      sendError(res, err, 400);
    }
  });

  // Password change for authenticated admin
  router.post('/admin/change-password', async (req: AdminRequest, res: Response) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 10) {
      res.status(400).json({ error: 'New password must be at least 10 characters.' });
      return;
    }
    if (await isEnvPasswordConfigured()) {
      res.status(400).json({
        error:
          'Admin password is managed by server environment variables (ADMIN_PASSWORD_HASH / ADMIN_PASSWORD). Update it in your environment settings.',
      });
      return;
    }
    if (!hasDatabaseConfigured()) {
      res.status(503).json({
        error:
          'Database is not connected yet. Update ADMIN_PASSWORD in your environment variables or attach PostgreSQL.',
      });
      return;
    }
    try {
      const passwordHash = await hashPassword(newPassword);
      await db
        .update(adminUsers)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(adminUsers.id, req.admin!.id));
      await logAudit(req.admin!.email, 'update', 'auth', String(req.admin!.id), 'Updated admin password');
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  return router;
}
