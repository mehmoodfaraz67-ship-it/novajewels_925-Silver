import express from 'express';
import { CATEGORIES, PRODUCTS } from '../src/data/products.ts';
import { STORE_POLICIES } from '../src/data/storePolicies.ts';
import { getStorefrontSnapshot } from '../src/db/storefrontService.ts';
import { createAdminRouter } from '../src/routes/adminRoutes.ts';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

// Mount public storefront, media, admin auth, and protected CRUD API routes
app.use('/api', createAdminRouter());

app.get('/api/health', async (_req, res) => {
  let catalogCount = PRODUCTS.length;
  try {
    const snap = await getStorefrontSnapshot();
    catalogCount = snap.products.length;
  } catch {
    // Fallback to bundled count if database is not yet initialized
  }
  res.json({
    ok: true,
    hasGeminiKey: Boolean(process.env['GEMINI_API_KEY']?.trim()),
    catalogCount,
  });
});

app.get('/api/catalog', async (_req, res) => {
  try {
    const snap = await getStorefrontSnapshot();
    res.json({
      categories: snap.categories,
      products: snap.products,
      policies: {
        ...STORE_POLICIES,
        freeShippingThreshold: snap.settings.content.freeShippingThreshold,
        standardShippingFee: snap.settings.content.standardShippingFee,
        whatsappNumber: snap.settings.contact.whatsappNumber,
        phoneDisplay: snap.settings.contact.phoneDisplay,
        email: snap.settings.contact.email,
      },
    });
  } catch {
    res.json({
      categories: CATEGORIES,
      products: PRODUCTS,
      policies: STORE_POLICIES,
    });
  }
});

export default app;
