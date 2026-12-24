import { CATEGORIES, PRODUCTS } from '../data/products';
import { DEFAULT_SITE_SETTINGS } from '../db/defaults';
import type {
  AuditLogEntry,
  DashboardStats,
  MediaAsset,
  SaleCampaign,
  SiteSettingsMap,
  StorefrontData,
} from '../types/admin';
import type { CategoryInfo, Product, ProductView, SilverSpecifications } from '../types/store';

const LOCAL_STORE_KEY = 'novajewels_local_store_v1';
const MAX_LOCAL_MEDIA_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB per file to stay inside browser quota

interface LocalStoreState {
  version: number;
  categories: CategoryInfo[];
  products: Product[];
  sales: SaleCampaign[];
  settings: SiteSettingsMap;
  media: MediaAsset[];
  logs: AuditLogEntry[];
  nextCatId: number;
  nextSaleId: number;
  nextLogId: number;
}

function slugify(input: string): string {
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
  return 'American Zircon';
}

function inferGender(name: string, description: string, category: string): string {
  const hay = `${name} ${description} ${category}`.toLowerCase();
  if (hay.includes("men's") || hay.includes('mens ') || hay.includes('gentlemen')) return 'Men';
  if (hay.includes('unisex')) return 'Unisex';
  return 'Women';
}

function deepMerge<T extends Record<string, unknown>>(
  base: T,
  override: Record<string, unknown> | undefined
): T {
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

function buildDefaultState(): LocalStoreState {
  const categories: CategoryInfo[] = CATEGORIES.map((c, idx) => ({
    ...c,
    id: idx + 1,
    isVisible: true,
    sortOrder: idx,
  }));

  const products: Product[] = PRODUCTS.map((p, idx) => {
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
      material: '925 Sterling Silver Hallmarked',
      sortOrder: idx,
    };
  });

  return {
    version: Date.now(),
    categories,
    products,
    sales: [],
    settings: JSON.parse(JSON.stringify(DEFAULT_SITE_SETTINGS)) as SiteSettingsMap,
    media: [],
    logs: [],
    nextCatId: categories.length + 1,
    nextSaleId: 1,
    nextLogId: 1,
  };
}

function loadState(): LocalStoreState {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    const defaults = buildDefaultState();
    return {
      version: typeof parsed.version === 'number' ? parsed.version : defaults.version,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      products: Array.isArray(parsed.products) ? parsed.products : defaults.products,
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      settings: parsed.settings
        ? {
            homepage: deepMerge(
              DEFAULT_SITE_SETTINGS.homepage as unknown as Record<string, unknown>,
              parsed.settings.homepage as unknown as Record<string, unknown>
            ) as unknown as SiteSettingsMap['homepage'],
            branding: deepMerge(
              DEFAULT_SITE_SETTINGS.branding as unknown as Record<string, unknown>,
              parsed.settings.branding as unknown as Record<string, unknown>
            ) as unknown as SiteSettingsMap['branding'],
            content: deepMerge(
              DEFAULT_SITE_SETTINGS.content as unknown as Record<string, unknown>,
              parsed.settings.content as unknown as Record<string, unknown>
            ) as unknown as SiteSettingsMap['content'],
            contact: deepMerge(
              DEFAULT_SITE_SETTINGS.contact as unknown as Record<string, unknown>,
              parsed.settings.contact as unknown as Record<string, unknown>
            ) as unknown as SiteSettingsMap['contact'],
            seo: deepMerge(
              DEFAULT_SITE_SETTINGS.seo as unknown as Record<string, unknown>,
              parsed.settings.seo as unknown as Record<string, unknown>
            ) as unknown as SiteSettingsMap['seo'],
          }
        : defaults.settings,
      media: Array.isArray(parsed.media) ? parsed.media : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      nextCatId:
        typeof parsed.nextCatId === 'number'
          ? parsed.nextCatId
          : (parsed.categories?.length || defaults.categories.length) + 1,
      nextSaleId:
        typeof parsed.nextSaleId === 'number' ? parsed.nextSaleId : (parsed.sales?.length || 0) + 1,
      nextLogId:
        typeof parsed.nextLogId === 'number' ? parsed.nextLogId : (parsed.logs?.length || 0) + 1,
    };
  } catch {
    return buildDefaultState();
  }
}

function saveState(state: LocalStoreState): void {
  state.version = Date.now();
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(state));
  } catch {
    throw new Error(
      'Browser localStorage quota is full. Try deleting unused uploaded images or using smaller images/URLs.'
    );
  }
}

function pushLog(
  state: LocalStoreState,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): void {
  const entry: AuditLogEntry = {
    id: state.nextLogId++,
    actorEmail: 'admin',
    action,
    entityType,
    entityId,
    summary,
    createdAt: new Date().toISOString(),
  };
  state.logs = [entry, ...state.logs].slice(0, 60);
}

function isCampaignActive(sale: SaleCampaign, nowMs: number): boolean {
  if (!sale.isActive || sale.discountPercent <= 0) return false;
  if (sale.startDate && new Date(sale.startDate).getTime() > nowMs) return false;
  if (sale.endDate && new Date(sale.endDate).getTime() < nowMs) return false;
  return true;
}

function applySalesToProduct(product: Product, activeSales: SaleCampaign[]): Product {
  const regularPrice = product.regularPrice ?? product.price;
  const productSalePrice =
    typeof product.salePrice === 'number' && product.salePrice > 0 && product.salePrice < regularPrice
      ? product.salePrice
      : null;

  let effectivePrice = productSalePrice ?? regularPrice;
  let effectiveCompareAt = productSalePrice
    ? regularPrice
    : product.compareAtPrice && product.compareAtPrice > regularPrice
    ? product.compareAtPrice
    : undefined;
  let effectiveDiscount =
    (product.discountPercent ?? 0) > 0
      ? product.discountPercent!
      : effectiveCompareAt && effectiveCompareAt > effectivePrice
      ? Math.round(((effectiveCompareAt - effectivePrice) / effectiveCompareAt) * 100)
      : 0;

  let bestDiscount = 0;
  for (const s of activeSales) {
    const targeted =
      !s.productIds || s.productIds.length === 0 || s.productIds.includes(product.id);
    if (targeted && s.discountPercent > bestDiscount) {
      bestDiscount = s.discountPercent;
    }
  }
  if (bestDiscount > 0) {
    const salePrice = Math.max(1, Math.round(regularPrice * (1 - bestDiscount / 100)));
    if (salePrice < effectivePrice) {
      effectivePrice = salePrice;
      effectiveCompareAt = regularPrice;
      effectiveDiscount = bestDiscount;
    }
  }

  return {
    ...product,
    price: effectivePrice,
    compareAtPrice: effectiveCompareAt,
    discountPercent: effectiveDiscount,
    inStock: Boolean(product.inStock) && (product.stockQuantity ?? 1) > 0,
  };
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

  return { reg, sale, disc, compareAt: sale !== null ? reg : undefined };
}

export function getLocalStorefront(): StorefrontData {
  const state = loadState();
  const nowMs = Date.now();
  const visibleCats = [...state.categories]
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const visibleSlugs = new Set(visibleCats.map((c) => String(c.slug)));
  const activeSales = state.sales.filter((s) => isCampaignActive(s, nowMs));
  const visibleProducts = [...state.products]
    .filter((p) => (p.status || 'active') === 'active' && visibleSlugs.has(String(p.category)))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((p) => applySalesToProduct(p, activeSales));

  return {
    version: state.version,
    categories: visibleCats,
    products: visibleProducts,
    activeSales,
    settings: state.settings,
    dbConnected: false,
  };
}

export function getLocalDashboard(): {
  stats: DashboardStats;
  recentLogs: AuditLogEntry[];
  dbConnected: boolean;
} {
  const state = loadState();
  const nowMs = Date.now();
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

  for (const p of state.products) {
    const slug = String(p.category).toLowerCase();
    if (slug === 'rings') totalRings += 1;
    else if (slug === 'necklaces' || slug === 'pendants') totalPendants += 1;
    else if (slug === 'ear-studs' || slug === 'earstuds') totalEarstuds += 1;
    else if (slug === 'bracelets') totalBracelets += 1;
    else if (slug === 'earrings') totalEarrings += 1;
    else if (slug === 'jewelry-sets') totalJewelrySets += 1;

    if (p.isFeatured || p.isBestSeller) featuredProducts += 1;
    if (p.status === 'draft') draftProducts += 1;
    if (p.inStock && (p.stockQuantity ?? 1) > 0) availableProducts += 1;
    else outOfStockProducts += 1;
  }

  return {
    stats: {
      totalProducts: state.products.length,
      totalCategories: state.categories.length,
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
      activeSalesCount: state.sales.filter((s) => isCampaignActive(s, nowMs)).length,
    },
    recentLogs: state.logs.slice(0, 15),
    dbConnected: false,
  };
}

export function getLocalAuditLogs(limit = 60): { logs: AuditLogEntry[] } {
  const state = loadState();
  return { logs: state.logs.slice(0, Math.max(1, limit)) };
}

// Products
export function getLocalProducts(): { products: Product[] } {
  const state = loadState();
  return {
    products: [...state.products].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
  };
}

export function createLocalProduct(payload: Record<string, unknown>): { product: Product } {
  const state = loadState();
  const name = String(payload.name || '').trim();
  const sku = String(payload.sku || '').trim();
  const categorySlug = String(payload.category || '').trim();
  const cat = state.categories.find((c) => String(c.slug) === categorySlug);
  if (!name || !sku || !cat) {
    throw new Error('Please provide product name, SKU, and a valid category.');
  }

  let id = slugify(String(payload.id || name)) || `piece-${Date.now()}`;
  if (state.products.some((p) => p.id === id)) {
    id = `${id}-${Math.floor(100 + Math.random() * 900)}`;
  }

  const { reg, sale, disc, compareAt } = normalizePricing(
    Number(payload.regularPrice) || 1000,
    payload.salePrice !== undefined && payload.salePrice !== null ? Number(payload.salePrice) : null,
    payload.discountPercent !== undefined ? Number(payload.discountPercent) : undefined
  );
  const stockQty =
    typeof payload.stockQuantity === 'number' ? Math.max(0, Math.floor(payload.stockQuantity)) : 10;
  const image = String(payload.image || '').trim();
  const imageFit = payload.imageFit === 'contain' ? 'contain' : 'cover';
  const rawViews = Array.isArray(payload.views) ? (payload.views as ProductView[]) : [];
  const views: ProductView[] =
    rawViews.length > 0 ? rawViews : [{ id: 'primary', label: 'Studio View', image, objectFit: imageFit }];
  const rawSpecs = (payload.specs || {}) as Partial<SilverSpecifications>;

  const product: Product = {
    id,
    sku,
    name,
    category: cat.slug,
    categoryLabel: String(payload.categoryLabel || cat.shortName),
    genderCollection: String(payload.genderCollection || 'Women'),
    price: sale ?? reg,
    regularPrice: reg,
    salePrice: sale,
    compareAtPrice: compareAt,
    discountPercent: disc,
    stockQuantity: stockQty,
    shortTag: payload.shortTag ? String(payload.shortTag).trim() : undefined,
    isBestSeller: Boolean(payload.isBestSeller),
    isNewArrival: Boolean(payload.isNewArrival),
    isFeatured: Boolean(payload.isFeatured),
    inStock: (payload.inStock !== false) && stockQty > 0,
    status: (payload.status as 'active' | 'draft' | 'archived') || 'active',
    stoneType: String(payload.stoneType || 'American Zircon'),
    material: String(payload.material || '925 Sterling Silver Hallmarked'),
    description: String(payload.description || '').trim(),
    craftDetails: Array.isArray(payload.craftDetails)
      ? (payload.craftDetails as string[]).filter(Boolean)
      : [],
    sizes:
      Array.isArray(payload.sizes) && payload.sizes.length > 0
        ? (payload.sizes as string[]).filter(Boolean)
        : ['Standard'],
    sizeLabel: String(payload.sizeLabel || 'Standard'),
    image,
    imageFit,
    imagePosition: String(payload.imagePosition || '50% 50%'),
    views,
    specs: {
      purity: rawSpecs.purity?.trim() || '925 Sterling Silver (92.5% Pure)',
      plating: rawSpecs.plating?.trim() || 'Anti-Tarnish White Rhodium Finish',
      weightGrams: rawSpecs.weightGrams?.trim() || 'Approx. 4.2 g',
      gemstone: rawSpecs.gemstone?.trim() || String(payload.stoneType || 'American Zircon'),
      dimensions: rawSpecs.dimensions?.trim() || 'Standard Atelier Proportions',
      availableSizes: rawSpecs.availableSizes?.trim() || undefined,
      hallmark: rawSpecs.hallmark?.trim() || 'Stamped 925 Inside Band / Clasp',
      careNote:
        rawSpecs.careNote?.trim() ||
        'Store in the included velvet pouch and wipe gently with the microfiber silver cloth after wear.',
    },
    sortOrder: typeof payload.sortOrder === 'number' ? payload.sortOrder : 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  state.products = [product, ...state.products];
  pushLog(state, 'create', 'product', product.id, `Added product "${product.name}" (${product.sku})`);
  saveState(state);
  return { product };
}

export function updateLocalProduct(id: string, payload: Record<string, unknown>): { product: Product } {
  const state = loadState();
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Product not found.');
  const existing = state.products[idx];

  let catSlug = existing.category;
  let catLabel = existing.categoryLabel;
  if (payload.category !== undefined) {
    const cat = state.categories.find((c) => String(c.slug) === String(payload.category));
    if (!cat) throw new Error('Selected category does not exist.');
    catSlug = cat.slug;
    catLabel = String(payload.categoryLabel || cat.shortName);
  } else if (payload.categoryLabel !== undefined) {
    catLabel = String(payload.categoryLabel);
  }

  const nextReg =
    payload.regularPrice !== undefined
      ? Number(payload.regularPrice)
      : existing.regularPrice ?? existing.price;
  const nextSale =
    payload.salePrice !== undefined
      ? payload.salePrice === null
        ? null
        : Number(payload.salePrice)
      : existing.salePrice ?? null;
  const nextDisc =
    payload.discountPercent !== undefined ? Number(payload.discountPercent) : undefined;
  const { reg, sale, disc, compareAt } = normalizePricing(nextReg, nextSale, nextDisc);

  const stockQty =
    payload.stockQuantity !== undefined
      ? Math.max(0, Math.floor(Number(payload.stockQuantity)))
      : existing.stockQuantity ?? 10;
  const nextInStock =
    (payload.inStock !== undefined ? Boolean(payload.inStock) : existing.inStock) && stockQty > 0;
  const nextImage = payload.image !== undefined ? String(payload.image).trim() : existing.image;
  const nextFit =
    payload.imageFit === 'contain' || payload.imageFit === 'cover'
      ? payload.imageFit
      : existing.imageFit;
  const rawSpecs = (payload.specs || {}) as Partial<SilverSpecifications>;

  const updated: Product = {
    ...existing,
    sku: payload.sku !== undefined ? String(payload.sku).trim() : existing.sku,
    name: payload.name !== undefined ? String(payload.name).trim() : existing.name,
    category: catSlug,
    categoryLabel: catLabel,
    genderCollection:
      payload.genderCollection !== undefined
        ? String(payload.genderCollection)
        : existing.genderCollection,
    price: sale ?? reg,
    regularPrice: reg,
    salePrice: sale,
    compareAtPrice: compareAt,
    discountPercent: disc,
    stockQuantity: stockQty,
    shortTag:
      payload.shortTag !== undefined ? String(payload.shortTag).trim() || undefined : existing.shortTag,
    isBestSeller:
      payload.isBestSeller !== undefined ? Boolean(payload.isBestSeller) : existing.isBestSeller,
    isNewArrival:
      payload.isNewArrival !== undefined ? Boolean(payload.isNewArrival) : existing.isNewArrival,
    isFeatured:
      payload.isFeatured !== undefined ? Boolean(payload.isFeatured) : existing.isFeatured,
    inStock: nextInStock,
    status: (payload.status as 'active' | 'draft' | 'archived') || existing.status || 'active',
    stoneType: payload.stoneType !== undefined ? String(payload.stoneType) : existing.stoneType,
    material: payload.material !== undefined ? String(payload.material) : existing.material,
    description:
      payload.description !== undefined ? String(payload.description).trim() : existing.description,
    craftDetails: Array.isArray(payload.craftDetails)
      ? (payload.craftDetails as string[]).filter(Boolean)
      : existing.craftDetails,
    sizes:
      Array.isArray(payload.sizes) && payload.sizes.length > 0
        ? (payload.sizes as string[]).filter(Boolean)
        : existing.sizes,
    sizeLabel: payload.sizeLabel !== undefined ? String(payload.sizeLabel) : existing.sizeLabel,
    image: nextImage,
    imageFit: nextFit,
    imagePosition:
      payload.imagePosition !== undefined ? String(payload.imagePosition) : existing.imagePosition,
    views:
      payload.views !== undefined
        ? Array.isArray(payload.views) && payload.views.length > 0
          ? (payload.views as ProductView[])
          : [{ id: 'primary', label: 'Studio View', image: nextImage, objectFit: nextFit || 'cover' }]
        : existing.views,
    specs: {
      ...existing.specs,
      ...rawSpecs,
    },
    sortOrder: payload.sortOrder !== undefined ? Number(payload.sortOrder) : existing.sortOrder,
    updatedAt: new Date().toISOString(),
  };

  state.products[idx] = updated;
  pushLog(state, 'update', 'product', updated.id, `Updated product "${updated.name}"`);
  saveState(state);
  return { product: updated };
}

export function deleteLocalProduct(id: string): { ok: boolean } {
  const state = loadState();
  const target = state.products.find((p) => p.id === id);
  if (!target) throw new Error('Product not found.');
  state.products = state.products.filter((p) => p.id !== id);
  pushLog(state, 'delete', 'product', id, `Deleted product "${target.name}"`);
  saveState(state);
  return { ok: true };
}

// Categories
export function getLocalCategories(): { categories: CategoryInfo[] } {
  const state = loadState();
  return {
    categories: [...state.categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
  };
}

export function createLocalCategory(payload: Record<string, unknown>): { category: CategoryInfo } {
  const state = loadState();
  const name = String(payload.name || '').trim();
  const slug = slugify(String(payload.slug || payload.shortName || name));
  if (!name || !slug) throw new Error('Category name and slug are required.');
  if (state.categories.some((c) => String(c.slug) === slug)) {
    throw new Error('A category with this slug already exists.');
  }

  const maxOrder = state.categories.reduce((m, c) => Math.max(m, c.sortOrder ?? 0), -1);
  const category: CategoryInfo = {
    id: state.nextCatId++,
    slug,
    name,
    shortName: String(payload.shortName || name).trim(),
    subtitle: String(payload.subtitle || '').trim(),
    description: String(payload.description || '').trim(),
    image: String(payload.image || '').trim(),
    isVisible: payload.isVisible !== false,
    sortOrder: typeof payload.sortOrder === 'number' ? payload.sortOrder : maxOrder + 1,
  };

  state.categories.push(category);
  pushLog(state, 'create', 'category', slug, `Created category "${category.name}"`);
  saveState(state);
  return { category };
}

export function updateLocalCategory(
  id: number,
  payload: Record<string, unknown>
): { category: CategoryInfo } {
  const state = loadState();
  const idx = state.categories.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error('Category not found.');
  const existing = state.categories[idx];

  const updated: CategoryInfo = {
    ...existing,
    name: payload.name !== undefined ? String(payload.name).trim() : existing.name,
    shortName:
      payload.shortName !== undefined ? String(payload.shortName).trim() : existing.shortName,
    slug: payload.slug !== undefined ? slugify(String(payload.slug)) || existing.slug : existing.slug,
    subtitle: payload.subtitle !== undefined ? String(payload.subtitle).trim() : existing.subtitle,
    description:
      payload.description !== undefined ? String(payload.description).trim() : existing.description,
    image: payload.image !== undefined ? String(payload.image).trim() : existing.image,
    isVisible: payload.isVisible !== undefined ? Boolean(payload.isVisible) : existing.isVisible,
    sortOrder: payload.sortOrder !== undefined ? Number(payload.sortOrder) : existing.sortOrder,
  };

  state.categories[idx] = updated;
  if (updated.shortName !== existing.shortName) {
    state.products = state.products.map((p) =>
      String(p.category) === String(updated.slug)
        ? { ...p, categoryLabel: updated.shortName }
        : p
    );
  }
  pushLog(state, 'update', 'category', String(updated.slug), `Updated category "${updated.name}"`);
  saveState(state);
  return { category: updated };
}

export function deleteLocalCategory(id: number): { ok: boolean } {
  const state = loadState();
  const existing = state.categories.find((c) => c.id === id);
  if (!existing) throw new Error('Category not found.');
  const count = state.products.filter((p) => String(p.category) === String(existing.slug)).length;
  if (count > 0) {
    throw new Error(
      `Cannot delete "${existing.shortName}" while ${count} product(s) belong to it. Move or delete those products first.`
    );
  }
  state.categories = state.categories.filter((c) => c.id !== id);
  pushLog(state, 'delete', 'category', String(existing.slug), `Deleted category "${existing.name}"`);
  saveState(state);
  return { ok: true };
}

// Sales
export function getLocalSales(): { sales: SaleCampaign[] } {
  const state = loadState();
  return { sales: state.sales };
}

export function createLocalSale(payload: Record<string, unknown>): { sale: SaleCampaign } {
  const state = loadState();
  const sale: SaleCampaign = {
    id: state.nextSaleId++,
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    bannerText: String(payload.bannerText || '').trim(),
    discountPercent: Math.max(0, Math.min(90, Math.round(Number(payload.discountPercent) || 0))),
    startDate: payload.startDate ? String(payload.startDate) : null,
    endDate: payload.endDate ? String(payload.endDate) : null,
    isActive: Boolean(payload.isActive),
    productIds: Array.isArray(payload.productIds) ? (payload.productIds as string[]) : [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  state.sales = [sale, ...state.sales];
  pushLog(state, 'create', 'sale', String(sale.id), `Created sale campaign "${sale.title}"`);
  saveState(state);
  return { sale };
}

export function updateLocalSale(
  id: number,
  payload: Record<string, unknown>
): { sale: SaleCampaign } {
  const state = loadState();
  const idx = state.sales.findIndex((s) => s.id === id);
  if (idx === -1) throw new Error('Sale campaign not found.');
  const existing = state.sales[idx];
  const updated: SaleCampaign = {
    ...existing,
    title: payload.title !== undefined ? String(payload.title).trim() : existing.title,
    description:
      payload.description !== undefined ? String(payload.description).trim() : existing.description,
    bannerText:
      payload.bannerText !== undefined ? String(payload.bannerText).trim() : existing.bannerText,
    discountPercent:
      payload.discountPercent !== undefined
        ? Math.max(0, Math.min(90, Math.round(Number(payload.discountPercent))))
        : existing.discountPercent,
    startDate:
      payload.startDate !== undefined
        ? payload.startDate
          ? String(payload.startDate)
          : null
        : existing.startDate,
    endDate:
      payload.endDate !== undefined
        ? payload.endDate
          ? String(payload.endDate)
          : null
        : existing.endDate,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : existing.isActive,
    productIds: Array.isArray(payload.productIds)
      ? (payload.productIds as string[])
      : existing.productIds,
    updatedAt: new Date().toISOString(),
  };
  state.sales[idx] = updated;
  pushLog(state, 'update', 'sale', String(updated.id), `Updated sale campaign "${updated.title}"`);
  saveState(state);
  return { sale: updated };
}

export function deleteLocalSale(id: number): { ok: boolean } {
  const state = loadState();
  const existing = state.sales.find((s) => s.id === id);
  if (!existing) throw new Error('Sale campaign not found.');
  state.sales = state.sales.filter((s) => s.id !== id);
  pushLog(state, 'delete', 'sale', String(id), `Deleted sale campaign "${existing.title}"`);
  saveState(state);
  return { ok: true };
}

// Settings
export function getLocalSettings(): { settings: SiteSettingsMap } {
  return { settings: loadState().settings };
}

export function updateLocalSetting<K extends keyof SiteSettingsMap>(
  key: K,
  value: Partial<SiteSettingsMap[K]>
): { settings: SiteSettingsMap } {
  const state = loadState();
  state.settings = {
    ...state.settings,
    [key]: deepMerge(
      state.settings[key] as unknown as Record<string, unknown>,
      value as unknown as Record<string, unknown>
    ),
  };
  pushLog(state, 'update', 'settings', key, `Updated ${key} settings`);
  saveState(state);
  return { settings: state.settings };
}

// Media
export function getLocalMedia(): { media: MediaAsset[] } {
  return { media: loadState().media };
}

export async function uploadLocalMedia(file: File): Promise<{ asset: MediaAsset }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('In Local Storage mode, only image files (JPG, PNG, WebP, GIF) under 1.5 MB are supported. For videos, paste a hosted URL.');
  }
  if (file.size > MAX_LOCAL_MEDIA_BYTES) {
    throw new Error('Image is larger than 1.5 MB. Please compress it or paste a hosted image URL.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  const state = loadState();
  const asset: MediaAsset = {
    id: `med_local_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    filename: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    url: dataUrl,
    uploadedBy: 'admin',
    createdAt: new Date().toISOString(),
  };

  state.media = [asset, ...state.media];
  pushLog(state, 'upload', 'media', asset.id, `Uploaded image "${asset.filename}"`);
  saveState(state);
  return { asset };
}

export function deleteLocalMedia(id: string): { ok: boolean } {
  const state = loadState();
  const existing = state.media.find((m) => m.id === id);
  if (!existing) throw new Error('Media asset not found.');
  state.media = state.media.filter((m) => m.id !== id);
  pushLog(state, 'delete', 'media', id, `Deleted media "${existing.filename}"`);
  saveState(state);
  return { ok: true };
}
