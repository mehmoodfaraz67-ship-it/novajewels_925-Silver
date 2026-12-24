import crypto from 'crypto';
import { asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { CATEGORIES, PRODUCTS } from '../data/products.ts';
import type {
  AuditLogEntry,
  BrandingSettings,
  ContactSettings,
  ContentSettings,
  DashboardStats,
  HomepageSettings,
  MediaAsset,
  SaleCampaign,
  SeoSettings,
  SiteSettingsMap,
  StorefrontData,
} from '../types/admin.ts';
import type { CategoryInfo, Product, ProductView, SilverSpecifications } from '../types/store.ts';
import { DEFAULT_SITE_SETTINGS } from './defaults.ts';
import { db, hasDatabaseConfigured } from './index.ts';
import {
  auditLogs,
  categories,
  mediaUploads,
  products,
  saleCampaigns,
  siteSettings,
} from './schema.ts';

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'Database is not connected on this deployment yet. Add DATABASE_URL (Neon/Supabase/Vercel Postgres) in Vercel Environment Variables and redeploy to save changes permanently.'
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}

function assertDatabaseConfigured(): void {
  if (!hasDatabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }
}

function getBundledCategories(): CategoryInfo[] {
  return CATEGORIES.map((c, idx) => ({
    ...c,
    id: idx + 1,
    isVisible: true,
    sortOrder: idx,
  }));
}

function getBundledProducts(): Product[] {
  return PRODUCTS.map((p, idx) => {
    const regular = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
    const sale = p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null;
    const discount = sale ? Math.round(((regular - sale) / regular) * 100) : 0;
    return {
      ...p,
      regularPrice: regular,
      salePrice: sale,
      discountPercent: discount,
      stockQuantity: p.inStock ? 15 : 0,
      genderCollection: inferGender(p.name, p.description, String(p.category)),
      isFeatured: Boolean(p.isBestSeller || p.isNewArrival),
      status: 'active',
      stoneType: inferStoneType(p.specs?.gemstone),
      material: inferMaterial(p.specs?.plating),
      sortOrder: idx,
    };
  });
}

let seedPromise: Promise<void> | null = null;
let storefrontVersion = Date.now();

function bumpVersion(): number {
  storefrontVersion = Date.now();
  return storefrontVersion;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function inferStoneType(gemstone: string | undefined): string {
  const g = (gemstone || '').toLowerCase();
  if (g.includes('moissanite')) return 'Moissanite';
  if (g.includes('lab-grown diamond') || g.includes('lab grown diamond')) return 'Lab-Grown Diamond';
  if (g.includes('zircon') || g.includes('cz')) return 'American Zircon';
  return 'American Zircon';
}

function inferMaterial(plating: string | undefined): string {
  const p = (plating || '').toLowerCase();
  if (p.includes('rhodium')) return '925 Sterling Silver Hallmarked';
  return '925 Sterling Silver Hallmarked';
}

function inferGender(name: string, description: string, category: string): string {
  const hay = `${name} ${description} ${category}`.toLowerCase();
  if (hay.includes("men's") || hay.includes('mens ') || hay.includes('gentlemen')) return 'Men';
  if (hay.includes('unisex')) return 'Unisex';
  return 'Women';
}

function deepMerge<T extends Record<string, unknown>>(base: T, override: Record<string, unknown> | undefined): T {
  if (!override || typeof override !== 'object') return base;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === undefined) continue;
    const baseVal = base[key];
    if (
      val &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      baseVal &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      out[key] = deepMerge(baseVal as Record<string, unknown>, val as Record<string, unknown>);
    } else {
      out[key] = val;
    }
  }
  return out as T;
}

export async function ensureSeeded(): Promise<void> {
  if (!hasDatabaseConfigured()) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [{ count: catCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(categories);

        if (catCount === 0) {
          for (let i = 0; i < CATEGORIES.length; i++) {
            const cat = CATEGORIES[i];
            await db
              .insert(categories)
              .values({
                slug: String(cat.slug),
                name: cat.name,
                shortName: cat.shortName,
                subtitle: cat.subtitle,
                description: cat.description,
                image: cat.image,
                isVisible: true,
                sortOrder: i,
              })
              .onConflictDoNothing();
          }
        }

        const [{ count: prodCount }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(products);

        if (prodCount === 0) {
          for (let i = 0; i < PRODUCTS.length; i++) {
            const p = PRODUCTS[i];
            const regular = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
            const sale = p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null;
            const discount = sale ? Math.round(((regular - sale) / regular) * 100) : 0;

            await db
              .insert(products)
              .values({
                id: p.id,
                sku: p.sku,
                name: p.name,
                categorySlug: String(p.category),
                categoryLabel: p.categoryLabel,
                genderCollection: inferGender(p.name, p.description, String(p.category)),
                price: regular,
                salePrice: sale,
                compareAtPrice: p.compareAtPrice ?? null,
                discountPercent: discount,
                stockQuantity: p.inStock ? 15 : 0,
                shortTag: p.shortTag ?? null,
                isBestSeller: Boolean(p.isBestSeller),
                isNewArrival: Boolean(p.isNewArrival),
                isFeatured: Boolean(p.isBestSeller || p.isNewArrival),
                inStock: p.inStock,
                status: 'active',
                stoneType: inferStoneType(p.specs?.gemstone),
                material: inferMaterial(p.specs?.plating),
                description: p.description,
                craftDetails: p.craftDetails ?? [],
                sizes: p.sizes ?? [],
                sizeLabel: p.sizeLabel || 'Standard',
                image: p.image,
                imageFit: p.imageFit || 'cover',
                imagePosition: p.imagePosition || '50% 50%',
                views: p.views ?? [],
                specs: p.specs,
                sortOrder: i,
              })
              .onConflictDoNothing();
          }
        }

        const existingSettings = await db.select({ key: siteSettings.key }).from(siteSettings);
        const existingKeys = new Set(existingSettings.map((s) => s.key));

        for (const [key, value] of Object.entries(DEFAULT_SITE_SETTINGS)) {
          if (!existingKeys.has(key)) {
            await db
              .insert(siteSettings)
              .values({
                key,
                value: value as unknown as Record<string, unknown>,
              })
              .onConflictDoNothing();
          }
        }
      } catch (err) {
        seedPromise = null;
        throw new Error('Database initialization failed', { cause: err });
      }
    })();
  }
  return seedPromise;
}

function mapCategoryRow(row: typeof categories.$inferSelect): CategoryInfo {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.shortName,
    subtitle: row.subtitle,
    description: row.description,
    image: row.image,
    isVisible: row.isVisible,
    sortOrder: row.sortOrder,
  };
}

function mapSaleRow(row: typeof saleCampaigns.$inferSelect): SaleCampaign {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    bannerText: row.bannerText,
    discountPercent: row.discountPercent,
    startDate: row.startDate ? row.startDate.toISOString() : null,
    endDate: row.endDate ? row.endDate.toISOString() : null,
    isActive: row.isActive,
    productIds: Array.isArray(row.productIds) ? row.productIds : [],
    createdAt: row.createdAt?.toISOString(),
    updatedAt: row.updatedAt?.toISOString(),
  };
}

function isCampaignCurrentlyActive(sale: SaleCampaign, nowMs: number): boolean {
  if (!sale.isActive) return false;
  if (sale.discountPercent <= 0) return false;
  if (sale.startDate && new Date(sale.startDate).getTime() > nowMs) return false;
  if (sale.endDate && new Date(sale.endDate).getTime() < nowMs) return false;
  return true;
}

function mapProductRow(
  row: typeof products.$inferSelect,
  activeCampaigns: SaleCampaign[] = [],
  applyCampaignPricing = true
): Product {
  const regularPrice = row.price;
  const productSalePrice =
    typeof row.salePrice === 'number' && row.salePrice > 0 && row.salePrice < regularPrice
      ? row.salePrice
      : null;

  let effectivePrice = productSalePrice ?? regularPrice;
  let effectiveCompareAt = productSalePrice
    ? regularPrice
    : row.compareAtPrice && row.compareAtPrice > regularPrice
    ? row.compareAtPrice
    : undefined;
  let effectiveDiscount =
    row.discountPercent > 0
      ? row.discountPercent
      : effectiveCompareAt && effectiveCompareAt > effectivePrice
      ? Math.round(((effectiveCompareAt - effectivePrice) / effectiveCompareAt) * 100)
      : 0;

  if (applyCampaignPricing && activeCampaigns.length > 0) {
    let bestCampaignDiscount = 0;
    for (const c of activeCampaigns) {
      const targeted =
        !c.productIds || c.productIds.length === 0 || c.productIds.includes(row.id);
      if (targeted && c.discountPercent > bestCampaignDiscount) {
        bestCampaignDiscount = c.discountPercent;
      }
    }
    if (bestCampaignDiscount > 0) {
      const campaignPrice = Math.max(1, Math.round(regularPrice * (1 - bestCampaignDiscount / 100)));
      if (campaignPrice < effectivePrice) {
        effectivePrice = campaignPrice;
        effectiveCompareAt = regularPrice;
        effectiveDiscount = bestCampaignDiscount;
      }
    }
  }

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.categorySlug,
    categoryLabel: row.categoryLabel,
    genderCollection: row.genderCollection || 'Women',
    price: effectivePrice,
    regularPrice,
    salePrice: productSalePrice,
    compareAtPrice: effectiveCompareAt,
    discountPercent: effectiveDiscount,
    stockQuantity: row.stockQuantity,
    shortTag: row.shortTag || undefined,
    isBestSeller: row.isBestSeller,
    isNewArrival: row.isNewArrival,
    isFeatured: row.isFeatured,
    inStock: row.inStock && row.stockQuantity > 0,
    status: (row.status as 'active' | 'draft' | 'archived') || 'active',
    stoneType: row.stoneType,
    material: row.material,
    description: row.description,
    craftDetails: Array.isArray(row.craftDetails) ? row.craftDetails : [],
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    sizeLabel: row.sizeLabel || 'Standard',
    image: row.image,
    imageFit: row.imageFit === 'contain' ? 'contain' : 'cover',
    imagePosition: row.imagePosition || '50% 50%',
    views: Array.isArray(row.views) ? row.views : [],
    specs: row.specs,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt?.toISOString(),
    updatedAt: row.updatedAt?.toISOString(),
  };
}

export async function getAllSettings(): Promise<SiteSettingsMap> {
  if (!hasDatabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }
  await ensureSeeded();
  const rows = await db.select().from(siteSettings);
  const byKey = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    byKey.set(row.key, row.value || {});
  }

  return {
    homepage: deepMerge(
      DEFAULT_SITE_SETTINGS.homepage as unknown as Record<string, unknown>,
      byKey.get('homepage')
    ) as unknown as HomepageSettings,
    branding: deepMerge(
      DEFAULT_SITE_SETTINGS.branding as unknown as Record<string, unknown>,
      byKey.get('branding')
    ) as unknown as BrandingSettings,
    content: deepMerge(
      DEFAULT_SITE_SETTINGS.content as unknown as Record<string, unknown>,
      byKey.get('content')
    ) as unknown as ContentSettings,
    contact: deepMerge(
      DEFAULT_SITE_SETTINGS.contact as unknown as Record<string, unknown>,
      byKey.get('contact')
    ) as unknown as ContactSettings,
    seo: deepMerge(
      DEFAULT_SITE_SETTINGS.seo as unknown as Record<string, unknown>,
      byKey.get('seo')
    ) as unknown as SeoSettings,
  };
}

export async function updateSetting(
  key: keyof SiteSettingsMap,
  value: Record<string, unknown>,
  actorEmail: string
): Promise<SiteSettingsMap> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const current = await getAllSettings();
  const merged = deepMerge(
    current[key] as unknown as Record<string, unknown>,
    value
  );

  await db
    .insert(siteSettings)
    .values({ key, value: merged, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value: merged, updatedAt: new Date() },
    });

  await logAudit(actorEmail, 'update', 'settings', key, `Updated ${key} settings`);
  bumpVersion();
  return getAllSettings();
}

export async function getStorefrontSnapshot(): Promise<StorefrontData> {
  if (!hasDatabaseConfigured()) {
    return {
      version: storefrontVersion,
      categories: getBundledCategories(),
      products: getBundledProducts(),
      activeSales: [],
      settings: DEFAULT_SITE_SETTINGS,
    };
  }
  await ensureSeeded();
  const nowMs = Date.now();
  const [catRows, prodRows, saleRows, settings] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(eq(categories.isVisible, true))
      .orderBy(asc(categories.sortOrder), asc(categories.id)),
    db
      .select()
      .from(products)
      .where(eq(products.status, 'active'))
      .orderBy(asc(products.sortOrder), desc(products.createdAt)),
    db.select().from(saleCampaigns).orderBy(desc(saleCampaigns.updatedAt)),
    getAllSettings(),
  ]);

  const activeSales = saleRows
    .map(mapSaleRow)
    .filter((s) => isCampaignCurrentlyActive(s, nowMs));

  const visibleSlugs = new Set(catRows.map((c) => c.slug));
  const storefrontProducts = prodRows
    .filter((p) => visibleSlugs.has(p.categorySlug))
    .map((p) => mapProductRow(p, activeSales, true));

  return {
    version: storefrontVersion,
    categories: catRows.map(mapCategoryRow),
    products: storefrontProducts,
    activeSales,
    settings,
  };
}

export async function getDashboardStats(): Promise<{
  stats: DashboardStats;
  recentLogs: AuditLogEntry[];
}> {
  if (!hasDatabaseConfigured()) {
    const prodList = getBundledProducts();
    const catList = getBundledCategories();
    let totalRings = 0;
    let totalPendants = 0;
    let totalEarstuds = 0;
    let totalBracelets = 0;
    let totalEarrings = 0;
    let totalJewelrySets = 0;
    let featuredProducts = 0;
    let availableProducts = 0;
    let outOfStockProducts = 0;

    for (const p of prodList) {
      const slug = String(p.category).toLowerCase();
      if (slug === 'rings') totalRings += 1;
      else if (slug === 'necklaces' || slug === 'pendants') totalPendants += 1;
      else if (slug === 'ear-studs' || slug === 'earstuds') totalEarstuds += 1;
      else if (slug === 'bracelets') totalBracelets += 1;
      else if (slug === 'earrings') totalEarrings += 1;
      else if (slug === 'jewelry-sets') totalJewelrySets += 1;

      if (p.isFeatured || p.isBestSeller) featuredProducts += 1;
      if (p.inStock) availableProducts += 1;
      else outOfStockProducts += 1;
    }

    return {
      stats: {
        totalProducts: prodList.length,
        totalCategories: catList.length,
        totalRings,
        totalPendants,
        totalEarstuds,
        totalBracelets,
        totalEarrings,
        totalJewelrySets,
        featuredProducts,
        availableProducts,
        outOfStockProducts,
        draftProducts: 0,
        activeSalesCount: 0,
      },
      recentLogs: [],
    };
  }
  await ensureSeeded();
  const nowMs = Date.now();
  const [catRows, prodRows, saleRows, logRows] = await Promise.all([
    db.select().from(categories),
    db.select().from(products),
    db.select().from(saleCampaigns),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15),
  ]);

  let totalRings = 0;
  let totalPendants = 0;
  let totalEarstuds = 0;
  let totalBracelets = 0;
  let totalEarrings = 0;
  let totalJewelrySets = 0;
  let featuredProducts = 0;
  let availableProducts = 0;
  let outOfStockProducts = 0;
  let draftProducts = 0;

  for (const p of prodRows) {
    const slug = p.categorySlug.toLowerCase();
    if (slug === 'rings') totalRings += 1;
    else if (slug === 'necklaces' || slug === 'pendants') totalPendants += 1;
    else if (slug === 'ear-studs' || slug === 'earstuds') totalEarstuds += 1;
    else if (slug === 'bracelets') totalBracelets += 1;
    else if (slug === 'earrings') totalEarrings += 1;
    else if (slug === 'jewelry-sets') totalJewelrySets += 1;

    if (p.isFeatured || p.isBestSeller) featuredProducts += 1;
    if (p.status === 'draft') draftProducts += 1;
    if (p.inStock && p.stockQuantity > 0) availableProducts += 1;
    else outOfStockProducts += 1;
  }

  const activeSalesCount = saleRows
    .map(mapSaleRow)
    .filter((s) => isCampaignCurrentlyActive(s, nowMs)).length;

  return {
    stats: {
      totalProducts: prodRows.length,
      totalCategories: catRows.length,
      totalRings,
      totalPendants,
      totalEarstuds,
      totalBracelets,
      totalEarrings,
      totalJewelrySets,
      featuredProducts,
      availableProducts,
      outOfStockProducts,
      draftProducts,
      activeSalesCount,
    },
    recentLogs: logRows.map((l) => ({
      id: l.id,
      actorEmail: l.actorEmail,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      summary: l.summary,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}

export async function listAllCategoriesAdmin(): Promise<CategoryInfo[]> {
  if (!hasDatabaseConfigured()) {
    return getBundledCategories();
  }
  await ensureSeeded();
  const rows = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.id));
  return rows.map(mapCategoryRow);
}

export async function createCategory(
  input: {
    name: string;
    shortName?: string;
    slug?: string;
    subtitle?: string;
    description?: string;
    image: string;
    isVisible?: boolean;
    sortOrder?: number;
  },
  actorEmail: string
): Promise<CategoryInfo> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const slug = slugify(input.slug || input.shortName || input.name);
  if (!slug) {
    throw new Error('Category slug is required.');
  }
  const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
  if (existing.length > 0) {
    throw new Error('A category with this slug already exists.');
  }

  const [{ maxOrder }] = await db
    .select({ maxOrder: sql<number>`coalesce(max(${categories.sortOrder}), -1)::int` })
    .from(categories);

  const [created] = await db
    .insert(categories)
    .values({
      slug,
      name: input.name.trim(),
      shortName: (input.shortName || input.name).trim(),
      subtitle: (input.subtitle || '').trim(),
      description: (input.description || '').trim(),
      image: input.image.trim(),
      isVisible: input.isVisible ?? true,
      sortOrder: typeof input.sortOrder === 'number' ? input.sortOrder : maxOrder + 1,
    })
    .returning();

  await logAudit(actorEmail, 'create', 'category', created.slug, `Created category "${created.name}"`);
  bumpVersion();
  return mapCategoryRow(created);
}

export async function updateCategory(
  id: number,
  input: {
    name?: string;
    shortName?: string;
    slug?: string;
    subtitle?: string;
    description?: string;
    image?: string;
    isVisible?: boolean;
    sortOrder?: number;
  },
  actorEmail: string
): Promise<CategoryInfo> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) {
    throw new Error('Category not found.');
  }

  const nextSlug = input.slug ? slugify(input.slug) : existing.slug;
  if (!nextSlug) throw new Error('Invalid category slug.');

  const updates: Partial<typeof categories.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.shortName !== undefined) updates.shortName = input.shortName.trim();
  if (input.slug !== undefined) updates.slug = nextSlug;
  if (input.subtitle !== undefined) updates.subtitle = input.subtitle.trim();
  if (input.description !== undefined) updates.description = input.description.trim();
  if (input.image !== undefined) updates.image = input.image.trim();
  if (input.isVisible !== undefined) updates.isVisible = input.isVisible;
  if (input.sortOrder !== undefined) updates.sortOrder = input.sortOrder;

  const [updated] = await db
    .update(categories)
    .set(updates)
    .where(eq(categories.id, id))
    .returning();

  if (input.shortName !== undefined && input.shortName.trim() !== existing.shortName) {
    await db
      .update(products)
      .set({ categoryLabel: input.shortName.trim(), updatedAt: new Date() })
      .where(eq(products.categorySlug, updated.slug));
  }

  await logAudit(actorEmail, 'update', 'category', updated.slug, `Updated category "${updated.name}"`);
  bumpVersion();
  return mapCategoryRow(updated);
}

export async function deleteCategory(id: number, actorEmail: string): Promise<void> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) {
    throw new Error('Category not found.');
  }
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.categorySlug, existing.slug));

  if (total > 0) {
    throw new Error(
      `Cannot delete "${existing.shortName}" while ${total} product(s) belong to it. Move or delete those products first.`
    );
  }

  await db.delete(categories).where(eq(categories.id, id));
  await logAudit(actorEmail, 'delete', 'category', existing.slug, `Deleted category "${existing.name}"`);
  bumpVersion();
}

export async function listAllProductsAdmin(): Promise<Product[]> {
  if (!hasDatabaseConfigured()) {
    return getBundledProducts();
  }
  await ensureSeeded();
  const rows = await db
    .select()
    .from(products)
    .orderBy(asc(products.sortOrder), desc(products.updatedAt));
  return rows.map((row) => mapProductRow(row, [], false));
}

export interface ProductMutationInput {
  id?: string;
  sku: string;
  name: string;
  category: string;
  categoryLabel?: string;
  genderCollection?: string;
  regularPrice: number;
  salePrice?: number | null;
  discountPercent?: number;
  stockQuantity?: number;
  shortTag?: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  inStock?: boolean;
  status?: 'active' | 'draft' | 'archived';
  stoneType?: string;
  material?: string;
  description: string;
  craftDetails?: string[];
  sizes?: string[];
  sizeLabel?: string;
  image: string;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  views?: ProductView[];
  specs?: Partial<SilverSpecifications>;
  sortOrder?: number;
}

function normalizePricing(regularPrice: number, salePrice?: number | null, discountPercent?: number) {
  const reg = Math.max(1, Math.round(regularPrice));
  let sale: number | null =
    typeof salePrice === 'number' && salePrice > 0 && salePrice < reg ? Math.round(salePrice) : null;
  let disc =
    typeof discountPercent === 'number' && discountPercent > 0 && discountPercent <= 95
      ? Math.round(discountPercent)
      : 0;

  if (sale !== null) {
    disc = Math.round(((reg - sale) / reg) * 100);
  } else if (disc > 0) {
    sale = Math.max(1, Math.round(reg * (1 - disc / 100)));
  }

  return { reg, sale, disc, compareAt: sale !== null ? reg : null };
}

export async function createProduct(
  input: ProductMutationInput,
  actorEmail: string
): Promise<Product> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const baseId = slugify(input.id || input.name) || `piece-${Date.now()}`;
  let finalId = baseId;
  const existingId = await db.select({ id: products.id }).from(products).where(eq(products.id, finalId));
  if (existingId.length > 0) {
    finalId = `${baseId}-${crypto.randomBytes(2).toString('hex')}`;
  }

  const [cat] = await db.select().from(categories).where(eq(categories.slug, input.category));
  if (!cat) {
    throw new Error(`Category "${input.category}" does not exist.`);
  }

  const { reg, sale, disc, compareAt } = normalizePricing(
    input.regularPrice,
    input.salePrice,
    input.discountPercent
  );
  const stockQty = typeof input.stockQuantity === 'number' ? Math.max(0, Math.floor(input.stockQuantity)) : 10;
  const views: ProductView[] =
    Array.isArray(input.views) && input.views.length > 0
      ? input.views
      : [{ id: 'primary', label: 'Studio View', image: input.image.trim(), objectFit: input.imageFit || 'cover' }];

  const specs: SilverSpecifications = {
    purity: input.specs?.purity?.trim() || '925 Sterling Silver (92.5% Pure)',
    plating: input.specs?.plating?.trim() || 'Anti-Tarnish White Rhodium Finish',
    weightGrams: input.specs?.weightGrams?.trim() || 'Approx. 4.2 g',
    gemstone: input.specs?.gemstone?.trim() || input.stoneType || 'American Zircon',
    dimensions: input.specs?.dimensions?.trim() || 'Standard Atelier Proportions',
    availableSizes: input.specs?.availableSizes?.trim() || undefined,
    hallmark: input.specs?.hallmark?.trim() || 'Stamped 925 Inside Band / Clasp',
    careNote:
      input.specs?.careNote?.trim() ||
      'Store in the included velvet pouch and wipe gently with the microfiber silver cloth after wear.',
  };

  const [created] = await db
    .insert(products)
    .values({
      id: finalId,
      sku: input.sku.trim(),
      name: input.name.trim(),
      categorySlug: cat.slug,
      categoryLabel: input.categoryLabel?.trim() || cat.shortName,
      genderCollection: input.genderCollection?.trim() || 'Women',
      price: reg,
      salePrice: sale,
      compareAtPrice: compareAt,
      discountPercent: disc,
      stockQuantity: stockQty,
      shortTag: input.shortTag?.trim() || null,
      isBestSeller: Boolean(input.isBestSeller),
      isNewArrival: Boolean(input.isNewArrival),
      isFeatured: Boolean(input.isFeatured),
      inStock: (input.inStock ?? true) && stockQty > 0,
      status: input.status || 'active',
      stoneType: input.stoneType?.trim() || 'American Zircon',
      material: input.material?.trim() || '925 Sterling Silver Hallmarked',
      description: input.description.trim(),
      craftDetails: Array.isArray(input.craftDetails) ? input.craftDetails.filter(Boolean) : [],
      sizes:
        Array.isArray(input.sizes) && input.sizes.length > 0
          ? input.sizes.filter(Boolean)
          : ['Standard'],
      sizeLabel: input.sizeLabel?.trim() || 'Standard',
      image: input.image.trim(),
      imageFit: input.imageFit === 'contain' ? 'contain' : 'cover',
      imagePosition: input.imagePosition?.trim() || '50% 50%',
      views,
      specs,
      sortOrder: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
    })
    .returning();

  await logAudit(actorEmail, 'create', 'product', created.id, `Added product "${created.name}" (${created.sku})`);
  bumpVersion();
  return mapProductRow(created, [], false);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductMutationInput>,
  actorEmail: string
): Promise<Product> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(products).where(eq(products.id, id));
  if (!existing) {
    throw new Error('Product not found.');
  }

  let catSlug = existing.categorySlug;
  let catLabel = existing.categoryLabel;
  if (input.category !== undefined) {
    const [cat] = await db.select().from(categories).where(eq(categories.slug, input.category));
    if (!cat) throw new Error(`Category "${input.category}" does not exist.`);
    catSlug = cat.slug;
    catLabel = input.categoryLabel?.trim() || cat.shortName;
  } else if (input.categoryLabel !== undefined) {
    catLabel = input.categoryLabel.trim();
  }

  const nextRegular = input.regularPrice !== undefined ? input.regularPrice : existing.price;
  const nextSale = input.salePrice !== undefined ? input.salePrice : existing.salePrice;
  const nextDisc = input.discountPercent !== undefined ? input.discountPercent : undefined;
  const { reg, sale, disc, compareAt } = normalizePricing(nextRegular, nextSale, nextDisc);

  const stockQty =
    input.stockQuantity !== undefined ? Math.max(0, Math.floor(input.stockQuantity)) : existing.stockQuantity;
  const nextInStock = (input.inStock ?? existing.inStock) && stockQty > 0;

  const nextImage = input.image !== undefined ? input.image.trim() : existing.image;
  const nextViews =
    input.views !== undefined
      ? input.views.length > 0
        ? input.views
        : [{ id: 'primary', label: 'Studio View', image: nextImage, objectFit: input.imageFit || 'cover' }]
      : existing.views;

  const nextSpecs: SilverSpecifications = {
    purity: input.specs?.purity?.trim() || existing.specs.purity,
    plating: input.specs?.plating?.trim() || existing.specs.plating,
    weightGrams: input.specs?.weightGrams?.trim() || existing.specs.weightGrams,
    gemstone: input.specs?.gemstone?.trim() || existing.specs.gemstone,
    dimensions: input.specs?.dimensions?.trim() || existing.specs.dimensions,
    availableSizes:
      input.specs?.availableSizes !== undefined
        ? input.specs.availableSizes.trim() || undefined
        : existing.specs.availableSizes,
    hallmark: input.specs?.hallmark?.trim() || existing.specs.hallmark,
    careNote: input.specs?.careNote?.trim() || existing.specs.careNote,
  };

  const [updated] = await db
    .update(products)
    .set({
      sku: input.sku !== undefined ? input.sku.trim() : existing.sku,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      categorySlug: catSlug,
      categoryLabel: catLabel,
      genderCollection:
        input.genderCollection !== undefined ? input.genderCollection.trim() : existing.genderCollection,
      price: reg,
      salePrice: sale,
      compareAtPrice: compareAt,
      discountPercent: disc,
      stockQuantity: stockQty,
      shortTag: input.shortTag !== undefined ? input.shortTag.trim() || null : existing.shortTag,
      isBestSeller: input.isBestSeller !== undefined ? Boolean(input.isBestSeller) : existing.isBestSeller,
      isNewArrival: input.isNewArrival !== undefined ? Boolean(input.isNewArrival) : existing.isNewArrival,
      isFeatured: input.isFeatured !== undefined ? Boolean(input.isFeatured) : existing.isFeatured,
      inStock: nextInStock,
      status: input.status || existing.status,
      stoneType: input.stoneType !== undefined ? input.stoneType.trim() : existing.stoneType,
      material: input.material !== undefined ? input.material.trim() : existing.material,
      description: input.description !== undefined ? input.description.trim() : existing.description,
      craftDetails:
        input.craftDetails !== undefined
          ? input.craftDetails.filter(Boolean)
          : existing.craftDetails,
      sizes:
        input.sizes !== undefined
          ? input.sizes.length > 0
            ? input.sizes.filter(Boolean)
            : ['Standard']
          : existing.sizes,
      sizeLabel: input.sizeLabel !== undefined ? input.sizeLabel.trim() : existing.sizeLabel,
      image: nextImage,
      imageFit: input.imageFit !== undefined ? input.imageFit : existing.imageFit,
      imagePosition:
        input.imagePosition !== undefined ? input.imagePosition.trim() : existing.imagePosition,
      views: nextViews,
      specs: nextSpecs,
      sortOrder: input.sortOrder !== undefined ? input.sortOrder : existing.sortOrder,
      updatedAt: new Date(),
    })
    .where(eq(products.id, id))
    .returning();

  await logAudit(actorEmail, 'update', 'product', updated.id, `Updated product "${updated.name}"`);
  bumpVersion();
  return mapProductRow(updated, [], false);
}

export async function deleteProduct(id: string, actorEmail: string): Promise<void> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(products).where(eq(products.id, id));
  if (!existing) throw new Error('Product not found.');

  await db.delete(products).where(eq(products.id, id));
  await logAudit(actorEmail, 'delete', 'product', existing.id, `Deleted product "${existing.name}"`);
  bumpVersion();
}

export async function listSaleCampaigns(): Promise<SaleCampaign[]> {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db.select().from(saleCampaigns).orderBy(desc(saleCampaigns.updatedAt));
  return rows.map(mapSaleRow);
}

export async function createSaleCampaign(
  input: {
    title: string;
    description?: string;
    bannerText?: string;
    discountPercent: number;
    startDate?: string | null;
    endDate?: string | null;
    isActive?: boolean;
    productIds?: string[];
  },
  actorEmail: string
): Promise<SaleCampaign> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [created] = await db
    .insert(saleCampaigns)
    .values({
      title: input.title.trim(),
      description: (input.description || '').trim(),
      bannerText: (input.bannerText || '').trim(),
      discountPercent: Math.max(0, Math.min(90, Math.round(input.discountPercent))),
      startDate: input.startDate ? new Date(input.startDate) : null,
      endDate: input.endDate ? new Date(input.endDate) : null,
      isActive: Boolean(input.isActive),
      productIds: Array.isArray(input.productIds) ? input.productIds : [],
    })
    .returning();

  await logAudit(actorEmail, 'create', 'sale', String(created.id), `Created sale campaign "${created.title}"`);
  bumpVersion();
  return mapSaleRow(created);
}

export async function updateSaleCampaign(
  id: number,
  input: Partial<{
    title: string;
    description: string;
    bannerText: string;
    discountPercent: number;
    startDate: string | null;
    endDate: string | null;
    isActive: boolean;
    productIds: string[];
  }>,
  actorEmail: string
): Promise<SaleCampaign> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(saleCampaigns).where(eq(saleCampaigns.id, id));
  if (!existing) throw new Error('Sale campaign not found.');

  const [updated] = await db
    .update(saleCampaigns)
    .set({
      title: input.title !== undefined ? input.title.trim() : existing.title,
      description: input.description !== undefined ? input.description.trim() : existing.description,
      bannerText: input.bannerText !== undefined ? input.bannerText.trim() : existing.bannerText,
      discountPercent:
        input.discountPercent !== undefined
          ? Math.max(0, Math.min(90, Math.round(input.discountPercent)))
          : existing.discountPercent,
      startDate:
        input.startDate !== undefined
          ? input.startDate
            ? new Date(input.startDate)
            : null
          : existing.startDate,
      endDate:
        input.endDate !== undefined
          ? input.endDate
            ? new Date(input.endDate)
            : null
          : existing.endDate,
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : existing.isActive,
      productIds: input.productIds !== undefined ? input.productIds : existing.productIds,
      updatedAt: new Date(),
    })
    .where(eq(saleCampaigns.id, id))
    .returning();

  await logAudit(actorEmail, 'update', 'sale', String(updated.id), `Updated sale campaign "${updated.title}"`);
  bumpVersion();
  return mapSaleRow(updated);
}

export async function deleteSaleCampaign(id: number, actorEmail: string): Promise<void> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(saleCampaigns).where(eq(saleCampaigns.id, id));
  if (!existing) throw new Error('Sale campaign not found.');
  await db.delete(saleCampaigns).where(eq(saleCampaigns.id, id));
  await logAudit(actorEmail, 'delete', 'sale', String(id), `Deleted sale campaign "${existing.title}"`);
  bumpVersion();
}

export async function saveMediaUpload(
  input: {
    filename: string;
    mimeType: string;
    dataBase64: string;
    sizeBytes: number;
    uploadedBy: string;
  }
): Promise<MediaAsset> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const id = `med_${crypto.randomBytes(10).toString('hex')}`;
  const cleanName = input.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'asset';

  const [created] = await db
    .insert(mediaUploads)
    .values({
      id,
      filename: cleanName,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      dataBase64: input.dataBase64,
      uploadedBy: input.uploadedBy,
    })
    .returning({
      id: mediaUploads.id,
      filename: mediaUploads.filename,
      mimeType: mediaUploads.mimeType,
      sizeBytes: mediaUploads.sizeBytes,
      uploadedBy: mediaUploads.uploadedBy,
      createdAt: mediaUploads.createdAt,
    });

  await logAudit(
    input.uploadedBy,
    'upload',
    'media',
    created.id,
    `Uploaded media "${created.filename}" (${Math.round(created.sizeBytes / 1024)} KB)`
  );

  return {
    id: created.id,
    filename: created.filename,
    mimeType: created.mimeType,
    sizeBytes: created.sizeBytes,
    url: `/api/media/${created.id}`,
    uploadedBy: created.uploadedBy,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function listMediaUploads(): Promise<MediaAsset[]> {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db
    .select({
      id: mediaUploads.id,
      filename: mediaUploads.filename,
      mimeType: mediaUploads.mimeType,
      sizeBytes: mediaUploads.sizeBytes,
      uploadedBy: mediaUploads.uploadedBy,
      createdAt: mediaUploads.createdAt,
    })
    .from(mediaUploads)
    .orderBy(desc(mediaUploads.createdAt));

  return rows.map((r) => ({
    id: r.id,
    filename: r.filename,
    mimeType: r.mimeType,
    sizeBytes: r.sizeBytes,
    url: `/api/media/${r.id}`,
    uploadedBy: r.uploadedBy,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function getMediaUploadById(id: string) {
  if (!hasDatabaseConfigured()) return null;
  const [row] = await db.select().from(mediaUploads).where(eq(mediaUploads.id, id));
  return row || null;
}

export async function deleteMediaUpload(id: string, actorEmail: string): Promise<void> {
  assertDatabaseConfigured();
  const [existing] = await db
    .select({ id: mediaUploads.id, filename: mediaUploads.filename })
    .from(mediaUploads)
    .where(eq(mediaUploads.id, id));
  if (!existing) throw new Error('Media asset not found.');
  await db.delete(mediaUploads).where(eq(mediaUploads.id, id));
  await logAudit(actorEmail, 'delete', 'media', id, `Deleted media "${existing.filename}"`);
}

export async function listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(Math.max(1, Math.min(200, limit)));

  return rows.map((l) => ({
    id: l.id,
    actorEmail: l.actorEmail,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    summary: l.summary,
    createdAt: l.createdAt.toISOString(),
  }));
}

export async function logAudit(
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  if (!hasDatabaseConfigured()) return;
  try {
    await db.insert(auditLogs).values({
      actorEmail,
      action,
      entityType,
      entityId,
      summary: summary.slice(0, 300),
    });
  } catch (err) {
    console.error('Audit log insert failed:', err);
  }
}

export async function importLegacyProducts(
  items: ProductMutationInput[],
  actorEmail: string
): Promise<{ imported: number; skipped: number }> {
  assertDatabaseConfigured();
  await ensureSeeded();
  const ids = items.map((i) => slugify(i.id || i.name)).filter(Boolean);
  const skus = items.map((i) => i.sku.trim()).filter(Boolean);

  const existingById =
    ids.length > 0
      ? new Set(
          (await db.select({ id: products.id }).from(products).where(inArray(products.id, ids))).map(
            (r) => r.id
          )
        )
      : new Set<string>();
  const existingBySku =
    skus.length > 0
      ? new Set(
          (await db.select({ sku: products.sku }).from(products).where(inArray(products.sku, skus))).map(
            (r) => r.sku.toLowerCase()
          )
        )
      : new Set<string>();

  let imported = 0;
  let skipped = 0;

  for (const item of items) {
    const candidateId = slugify(item.id || item.name);
    if (!item.name || !item.sku || existingById.has(candidateId) || existingBySku.has(item.sku.trim().toLowerCase())) {
      skipped += 1;
      continue;
    }
    try {
      await createProduct(item, actorEmail);
      existingById.add(candidateId);
      existingBySku.add(item.sku.trim().toLowerCase());
      imported += 1;
    } catch {
      skipped += 1;
    }
  }

  await logAudit(
    actorEmail,
    'migrate',
    'product',
    'legacy-local-storage',
    `Additive LocalStorage import: ${imported} imported, ${skipped} skipped`
  );
  return { imported, skipped };
}
