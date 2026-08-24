import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core';
import { createId } from '@paralleldrive/cuid2';

export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  niche: text('niche'),
  plan: text('plan', { enum: ['free', 'pro'] }).default('free').notNull(),
  researchUsed: integer('research_used').default(0).notNull(),
  generateUsed: integer('generate_used').default(0).notNull(),
  resetAt: integer('reset_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
}, (table) => ({
  emailIdx: index('users_email_idx').on(table.email),
}));

export const products = sqliteTable('products', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  platform: text('platform', { enum: ['shopee', 'tokopedia', 'tiktok'] }).notNull(),
  platformProductId: text('platform_product_id').notNull(),
  title: text('title').notNull(),
  price: real('price').notNull(),
  originalPrice: real('original_price'),
  commissionRate: real('commission_rate').notNull(),
  commissionAmount: real('commission_amount').notNull(),
  category: text('category'),
  url: text('url').notNull(),
  imageUrl: text('image_url'),
  rating: real('rating'),
  soldCount: integer('sold_count'),
  velocityScore: real('velocity_score').default(0),
  affiliateScore: real('affiliate_score').default(0),
  scrapedAt: integer('scraped_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
}, (table) => ({
  platformIdx: index('products_platform_idx').on(table.platform),
  categoryIdx: index('products_category_idx').on(table.category),
  affiliateScoreIdx: index('products_affiliate_score_idx').on(table.affiliateScore),
  platformProductIdIdx: index('products_platform_product_id_idx').on(table.platform, table.platformProductId),
}));

export const contentBriefs = sqliteTable('content_briefs', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: text('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  platform: text('platform', { enum: ['tiktok', 'reels', 'shorts', 'shopee_live'] }).notNull(),
  brief: text('brief', { mode: 'json' }).notNull(),
  script: text('script', { mode: 'json' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
}, (table) => ({
  userIdx: index('content_briefs_user_idx').on(table.userId),
  productIdx: index('content_briefs_product_idx').on(table.productId),
}));

export const payments = sqliteTable('payments', {
  id: text('id').primaryKey().$defaultFn(() => createId()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  orderId: text('order_id').notNull().unique(),
  amount: real('amount').notNull(),
  status: text('status', { enum: ['pending', 'paid', 'failed', 'expired'] }).default('pending').notNull(),
  paymentType: text('payment_type'),
  transactionId: text('transaction_id'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  paidAt: integer('paid_at', { mode: 'timestamp' }),
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
}, (table) => ({
  userIdx: index('payments_user_idx').on(table.userId),
  orderIdIdx: index('payments_order_id_idx').on(table.orderId),
}));