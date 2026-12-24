import type { CategoryInfo, Product } from './store.ts';

export interface HomepageSlide {
  id: string;
  image: string;
  alt: string;
  label: string;
  category: string;
}

export interface HomepageSectionConfig {
  id: 'hero' | 'collections' | 'showcase' | 'standards';
  label: string;
  visible: boolean;
  order: number;
}

export interface HomepageSettings {
  heroMode: 'video' | 'image';
  heroVideoUrl: string;
  heroImageUrl: string;
  heroPosterUrl: string;
  heroHeading: string;
  heroSubheading: string;
  heroShowTextOverlay: boolean;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  collectionsEyebrow: string;
  collectionsHeading: string;
  showcaseEyebrow: string;
  showcaseBestSellersHeading: string;
  showcaseNewArrivalsHeading: string;
  standardsEyebrow: string;
  standardsHeading: string;
  standardsDescription: string;
  standardsImageUrl: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  slides: HomepageSlide[];
  sections: HomepageSectionConfig[];
}

export interface BrandingSettings {
  brandName: string;
  headerWordmark: string;
  logoUrl: string;
  faviconUrl: string;
  tagline: string;
  footerSummary: string;
  footerTrustLine: string;
  copyrightLine: string;
  footerStandardsLine: string;
}

export interface AboutPillar {
  title: string;
  text: string;
}

export interface AboutCareStep {
  title: string;
  text: string;
}

export interface ContentSettings {
  aboutEyebrow: string;
  aboutHeading: string;
  aboutDescription: string;
  aboutImageUrl: string;
  aboutCtaLabel: string;
  materialEyebrow: string;
  materialHeading: string;
  materialDescription: string;
  materialPillars: AboutPillar[];
  careHeading: string;
  careImageUrl: string;
  careSteps: AboutCareStep[];
  whyChoosePillars: AboutPillar[];
  careInstructions: string;
  shippingPolicy: string;
  returnPolicy: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  navLinks: { label: string; page: 'home' | 'shop' | 'about' | 'contact' | 'wishlist' }[];
}

export interface ContactSettings {
  email: string;
  phoneDisplay: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  address: string;
  businessHours: string;
  contactEyebrow: string;
  contactHeading: string;
  contactDescription: string;
  whatsappCardHeading: string;
  whatsappCardDescription: string;
  whatsappButtonLabel: string;
  whatsappGreetingMessage: string;
  socialLinks: { name: string; handle: string; href: string }[];
}

export interface SeoSettings {
  siteTitle: string;
  siteDescription: string;
  homeTitle: string;
  collectionsTitle: string;
  aboutTitle: string;
  contactTitle: string;
}

export interface SiteSettingsMap {
  homepage: HomepageSettings;
  branding: BrandingSettings;
  content: ContentSettings;
  contact: ContactSettings;
  seo: SeoSettings;
}

export interface SaleCampaign {
  id: number;
  title: string;
  description: string;
  bannerText: string;
  discountPercent: number;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  productIds: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface AdminUserSummary {
  email: string;
  name: string;
  role: string;
  authMethod: 'session' | 'firebase';
  lastLoginAt?: string | null;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalRings: number;
  totalPendants: number;
  totalEarstuds: number;
  totalBracelets: number;
  totalEarrings: number;
  totalJewelrySets: number;
  featuredProducts: number;
  availableProducts: number;
  outOfStockProducts: number;
  draftProducts: number;
  activeSalesCount: number;
}

export interface StorefrontData {
  version: number;
  categories: CategoryInfo[];
  products: Product[];
  activeSales: SaleCampaign[];
  settings: SiteSettingsMap;
  dbConnected?: boolean;
}

export const MATERIAL_OPTIONS = [
  '925 Sterling Silver Hallmarked',
  'Rhodium Plated',
] as const;

export const STONE_OPTIONS = [
  'American Zircon',
  'Moissanite',
  'Lab-Grown Diamond',
  'Other',
] as const;

export const GENDER_OPTIONS = ['Women', 'Men', 'Unisex'] as const;

export const PRODUCT_STATUS_OPTIONS = ['active', 'draft', 'archived'] as const;
