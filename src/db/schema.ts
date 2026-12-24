import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { ProductView, SilverSpecifications } from '../types/store.ts';

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  name: text('name').notNull().default('Nova Jewels Admin'),
  role: text('role').notNull().default('admin'),
  passwordHash: text('password_hash'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminSessions = pgTable('admin_sessions', {
  id: serial('id').primaryKey(),
  tokenHash: text('token_hash').notNull().unique(),
  adminUserId: integer('admin_user_id')
    .references(() => adminUsers.id, { onDelete: 'cascade' })
    .notNull(),
  email: text('email').notNull(),
  csrfToken: text('csrf_token').notNull(),
  rememberMe: boolean('remember_me').notNull().default(false),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const loginAttempts = pgTable('login_attempts', {
  id: serial('id').primaryKey(),
  key: text('key').notNull(),
  ipAddress: text('ip_address'),
  email: text('email'),
  succeeded: boolean('succeeded').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  description: text('description').notNull().default(''),
  image: text('image').notNull(),
  isVisible: boolean('is_visible').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  sku: text('sku').notNull().unique(),
  name: text('name').notNull(),
  categorySlug: text('category_slug')
    .references(() => categories.slug, { onUpdate: 'cascade' })
    .notNull(),
  categoryLabel: text('category_label').notNull(),
  genderCollection: text('gender_collection').notNull().default('Unisex'),
  price: integer('price').notNull(),
  salePrice: integer('sale_price'),
  compareAtPrice: integer('compare_at_price'),
  discountPercent: integer('discount_percent').notNull().default(0),
  stockQuantity: integer('stock_quantity').notNull().default(10),
  shortTag: text('short_tag'),
  isBestSeller: boolean('is_best_seller').notNull().default(false),
  isNewArrival: boolean('is_new_arrival').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  inStock: boolean('in_stock').notNull().default(true),
  status: text('status').notNull().default('active'), // active | draft | archived
  stoneType: text('stone_type').notNull().default('American Zircon'),
  material: text('material').notNull().default('925 Sterling Silver Hallmarked'),
  description: text('description').notNull(),
  craftDetails: jsonb('craft_details').$type<string[]>().notNull().default([]),
  sizes: jsonb('sizes').$type<string[]>().notNull().default([]),
  sizeLabel: text('size_label').notNull().default('Standard'),
  image: text('image').notNull(),
  imageFit: text('image_fit').notNull().default('cover'),
  imagePosition: text('image_position').notNull().default('50% 50%'),
  views: jsonb('views').$type<ProductView[]>().notNull().default([]),
  specs: jsonb('specs').$type<SilverSpecifications>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const saleCampaigns = pgTable('sale_campaigns', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  bannerText: text('banner_text').notNull().default(''),
  discountPercent: integer('discount_percent').notNull().default(0),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  isActive: boolean('is_active').notNull().default(false),
  productIds: jsonb('product_ids').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const mediaUploads = pgTable('media_uploads', {
  id: text('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  uploadedBy: text('uploaded_by').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorEmail: text('actor_email').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
