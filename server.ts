import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Content,
  type FunctionDeclaration,
  type GenerateContentResponse,
} from '@google/genai';
import {
  CATEGORIES,
  getCategoryBySlug,
  getProductById,
  PRODUCTS,
} from './src/data/products.ts';
import { STORE_POLICIES } from './src/data/storePolicies.ts';
import { getStorefrontSnapshot } from './src/db/storefrontService.ts';
import { createAdminRouter } from './src/routes/adminRoutes.ts';
import type {
  AssistantAction,
  AssistantRequestPayload,
  AssistantResponsePayload,
} from './src/types/assistant.ts';
import type { CartItem, CategoryInfo, CategorySlug, Product } from './src/types/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

function computeCartTotals(items: CartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping =
    subtotal === 0
      ? 0
      : subtotal >= STORE_POLICIES.freeShippingThreshold
      ? 0
      : STORE_POLICIES.standardShippingFee;
  const total = subtotal + shipping;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, STORE_POLICIES.freeShippingThreshold - subtotal);
  return {
    totalQuantity,
    subtotal,
    shipping,
    total,
    remainingForFreeShipping,
    freeShippingThreshold: STORE_POLICIES.freeShippingThreshold,
  };
}

function resolveProduct(identifier: string, pool: Product[] = PRODUCTS): Product | undefined {
  const q = identifier.trim().toLowerCase();
  if (!q) return undefined;
  return (
    pool.find((p) => p.id.toLowerCase() === q) ||
    getProductById(q) ||
    pool.find((p) => p.sku.toLowerCase() === q) ||
    pool.find((p) => p.name.toLowerCase() === q) ||
    pool.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    )
  );
}

function matchSize(product: Product, requestedSize?: string): string {
  if (!requestedSize || !requestedSize.trim()) {
    return product.sizes[0] || 'Standard';
  }
  const needle = requestedSize.trim().toLowerCase();
  const exact = product.sizes.find((s) => s.toLowerCase() === needle);
  if (exact) return exact;
  const partial = product.sizes.find((s) => s.toLowerCase().includes(needle));
  return partial || product.sizes[0] || 'Standard';
}

function serializeProductBrief(p: Product) {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: p.category,
    categoryLabel: p.categoryLabel,
    price: p.price,
    priceFormatted: formatPkr(p.price),
    compareAtPrice: p.compareAtPrice,
    inStock: p.inStock,
    shortTag: p.shortTag || null,
    sizes: p.sizes,
    sizeLabel: p.sizeLabel,
    weight: p.specs.weightGrams,
    gemstone: p.specs.gemstone,
    plating: p.specs.plating,
    dimensions: p.specs.dimensions,
    description: p.description,
  };
}

const SEARCH_NOISE_WORDS = new Set([
  'show',
  'me',
  'find',
  'get',
  'list',
  'all',
  'any',
  'some',
  'please',
  'pls',
  'plz',
  'want',
  'need',
  'looking',
  'for',
  'with',
  'the',
  'a',
  'an',
  'in',
  'of',
  'to',
  'and',
  'or',
  'under',
  'below',
  'less',
  'than',
  'above',
  'over',
  'around',
  'budget',
  'price',
  'pkr',
  'rs',
  'rupees',
  '925',
  'silver',
  'sterling',
  'jewelry',
  'jewellery',
  'piece',
  'pieces',
  'item',
  'items',
  'product',
  'products',
  'best',
  'nice',
  'good',
  'cheap',
  'cheapest',
  'affordable',
  'lowest',
  'recommend',
  'suggest',
  'dikhao',
  'dikha',
  'batao',
  'chahiye',
  'ka',
  'ki',
  'ke',
  'ko',
  'wala',
  'wali',
  'wale',
]);

function stemToken(token: string): string {
  const clean = token.toLowerCase().replace(/[^a-z0-9.-]/g, '');
  if (clean.length <= 3) return clean;
  if (clean.endsWith('ies') && clean.length > 4) return `${clean.slice(0, -3)}y`;
  if (clean.endsWith('s') && !clean.endsWith('ss')) return clean.slice(0, -1);
  return clean;
}

function inferCategoryFromTokens(tokens: string[]): CategorySlug | undefined {
  for (const raw of tokens) {
    const t = stemToken(raw);
    if (t === 'ring' || t === 'solitaire' || t === 'band') return 'rings';
    if (t === 'necklace' || t === 'chain' || t === 'pendant' || t === 'medallion') return 'necklaces';
    if (t === 'bracelet' || t === 'cuff' || t === 'wrist') return 'bracelets';
    if (t === 'stud') return 'ear-studs';
    if (t === 'earring' || t === 'hoop' || t === 'drop' || t === 'teardrop') return 'earrings';
    if (t === 'set' || t === 'parure' || t === 'suite') return 'jewelry-sets';
  }
  return undefined;
}

const FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'search_products',
    description:
      'Search the real NovaJewels 925 sterling silver catalog by keyword, category, price range (PKR), ring/chain size, or feature. Always call this before listing or recommending products.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            'Keyword or feature such as ring, solitaire, zirconia, cuff, tennis, hoop, stud, bridal, herringbone, gift, 925, SKU.',
        },
        category: {
          type: Type.STRING,
          description:
            'Optional exact category slug: rings, necklaces, bracelets, earrings, ear-studs, jewelry-sets, or all.',
        },
        minPrice: {
          type: Type.NUMBER,
          description: 'Optional minimum price in PKR.',
        },
        maxPrice: {
          type: Type.NUMBER,
          description: 'Optional maximum price in PKR.',
        },
        size: {
          type: Type.STRING,
          description: 'Optional size or length filter, e.g. 14, 16, 45 cm, 17.8 cm.',
        },
        onlyBestSellers: {
          type: Type.BOOLEAN,
          description: 'Set true to filter for Best Sellers.',
        },
        onlyNewArrivals: {
          type: Type.BOOLEAN,
          description: 'Set true to filter for New Arrivals.',
        },
        sortBy: {
          type: Type.STRING,
          description: 'Sort order: relevance, price-asc, or price-desc.',
        },
      },
    },
  },
  {
    name: 'get_product_details',
    description:
      'Retrieve full verified specifications, silver weight, dimensions, craft details, hallmark, sizes, and care instructions for a single product.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdOrName: {
          type: Type.STRING,
          description: 'Product ID, SKU (e.g. NJ-RG-101), or product name.',
        },
      },
      required: ['productIdOrName'],
    },
  },
  {
    name: 'compare_products',
    description:
      'Compare 2 or more NovaJewels products side-by-side by exact price, silver weight, gemstone, dimensions, sizes, and finish.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdentifiers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of 2 to 4 product IDs, SKUs, or product names to compare.',
        },
      },
      required: ['productIdentifiers'],
    },
  },
  {
    name: 'add_to_cart',
    description:
      'Add a verified NovaJewels product to the customer shopping bag with a valid size/variant and quantity.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdOrName: {
          type: Type.STRING,
          description: 'Product ID, SKU, or exact product name.',
        },
        selectedSize: {
          type: Type.STRING,
          description:
            'Requested size or length (e.g. "14" for rings, "45 cm (18\\")" for necklaces). Defaults to first available size if omitted.',
        },
        quantity: {
          type: Type.NUMBER,
          description: 'Quantity to add (integer >= 1). Defaults to 1.',
        },
      },
      required: ['productIdOrName'],
    },
  },
  {
    name: 'update_cart_item',
    description:
      'Update the quantity of an existing item in the customer shopping bag. Setting quantity to 0 removes it.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdOrName: {
          type: Type.STRING,
          description: 'Product ID, SKU, or product name currently in the cart.',
        },
        selectedSize: {
          type: Type.STRING,
          description: 'Optional size/variant if the item exists in multiple sizes in cart.',
        },
        quantity: {
          type: Type.NUMBER,
          description: 'New total quantity for this cart item (0 removes the item).',
        },
      },
      required: ['productIdOrName', 'quantity'],
    },
  },
  {
    name: 'remove_from_cart',
    description: 'Remove an item from the customer shopping bag.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        productIdOrName: {
          type: Type.STRING,
          description: 'Product ID, SKU, or product name to remove from cart.',
        },
        selectedSize: {
          type: Type.STRING,
          description: 'Optional specific size/variant to remove.',
        },
      },
      required: ['productIdOrName'],
    },
  },
  {
    name: 'get_cart_summary',
    description:
      'Inspect the customer current shopping bag items, quantities, subtotal, shipping fee, remaining amount for free delivery, and total.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'navigate_store',
    description:
      'Navigate the customer to a store page, open their shopping bag drawer, open the checkout modal, or prepare a WhatsApp Concierge link.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        target: {
          type: Type.STRING,
          description:
            'Destination: home, shop, product, about, contact, wishlist, cart, checkout, or whatsapp.',
        },
        category: {
          type: Type.STRING,
          description:
            'When target is shop: rings, necklaces, bracelets, earrings, ear-studs, jewelry-sets, or all.',
        },
        productIdOrName: {
          type: Type.STRING,
          description: 'When target is product: product ID, SKU, or name.',
        },
      },
      required: ['target'],
    },
  },
];

function buildSystemInstruction(
  payload: AssistantRequestPayload,
  liveProducts: Product[],
  liveCategories: CategoryInfo[],
  liveEmail: string,
  livePhoneDisplay: string,
  freeShippingThreshold: number,
  standardShippingFee: number
): string {
  const catalogLines = liveProducts.map(
    (p) =>
      `- ${p.name} (${p.id} | ${p.sku} | ${p.category} | ${formatPkr(p.price)}${
        p.compareAtPrice ? ` was ${formatPkr(p.compareAtPrice)}` : ''
      } | ${p.specs.weightGrams} | ${p.specs.gemstone} | sizes: ${p.sizes.join(', ')} | ${
        p.inStock ? 'In Stock' : 'Order'
      }${p.shortTag ? ` | ${p.shortTag}` : ''})`
  ).join('\n');

  const cartSummary = computeCartTotals(payload.context.cartItems);
  const cartLines =
    payload.context.cartItems.length > 0
      ? payload.context.cartItems
          .map(
            (i) =>
              `- ${i.name} (${i.productId}, size ${i.selectedSize}, x${i.quantity}, ${formatPkr(
                i.price
              )})`
          )
          .join('\n')
      : '(Empty)';

  return `You are the **NovaJewels AI Shopping Assistant** for NovaJewels 925 Sterling Silver Jewelry.

POLICIES & CONTACT:
- Brand: ${STORE_POLICIES.brandName} (${STORE_POLICIES.location}) · ${STORE_POLICIES.materialStandard}
- Categories: ${liveCategories.map((c) => `${c.shortName} (${c.slug})`).join(', ')}
- Sizing: ${STORE_POLICIES.ringSizesInfo}
- Shipping: ${formatPkr(standardShippingFee)} standard insured; FREE at ${formatPkr(
    freeShippingThreshold
  )}+. ${STORE_POLICIES.deliveryTimeline}
- Discounts: ${STORE_POLICIES.discountsAndOffers}
- Exchange: ${STORE_POLICIES.returnAndExchangePolicy}
- Checkout: ${STORE_POLICIES.paymentAndOrdering}
- Care: ${STORE_POLICIES.careInstructions}
- Support: ${liveEmail} | WhatsApp/Phone ${livePhoneDisplay}

CUSTOMER CONTEXT:
- Route: ${JSON.stringify(payload.context.currentRoute)}
- Bag (${cartSummary.totalQuantity} items, Subtotal ${formatPkr(
    cartSummary.subtotal
  )}, Shipping ${
    cartSummary.shipping === 0 && cartSummary.subtotal > 0
      ? 'Free'
      : formatPkr(cartSummary.shipping)
  }, Total ${formatPkr(cartSummary.total)}):
${cartLines}
- Wishlist: ${
    payload.context.wishlistIds.length > 0 ? payload.context.wishlistIds.join(', ') : 'None'
  }

CATALOG (${liveProducts.length} REAL PIECES — NEVER INVENT PRODUCTS OR PRICES):
${catalogLines}

RULES:
1. NEVER invent product names, prices, weights, sizes, stock, or order IDs.
2. ALWAYS call \`search_products\` whenever showing, listing, searching, or recommending products (so product cards appear immediately). Pass \`category\` or \`maxPrice\` cleanly; leave \`query\` empty when showing a full category or budget list.
3. ALWAYS call \`compare_products\` when comparing pieces, \`get_product_details\` for deep specs, and \`add_to_cart\` / \`update_cart_item\` / \`remove_from_cart\` / \`get_cart_summary\` / \`navigate_store\` for bag & checkout actions.
4. Keep replies concise, warm, luxury-toned, and mobile-friendly with exact PKR prices. Match English or Roman Urdu naturally.`;
}

interface ModelAttemptConfig {
  model: string;
  thinkingLevel: ThinkingLevel;
  timeoutMs: number;
}

const MODEL_POOL: ModelAttemptConfig[] = [
  { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 3800 },
  { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 9000 },
];

const MODEL_COOLDOWN_MS = 90_000;
const modelCooldownUntil = new Map<string, number>();

function isModelCoolingDown(model: string): boolean {
  const until = modelCooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    modelCooldownUntil.delete(model);
    return false;
  }
  return true;
}

function isRetryableUpstreamError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('unavailable') ||
    msg.includes('internal') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('aborted') ||
    msg.includes('timeouterror') ||
    msg.includes('fetch failed')
  );
}

let cachedAiClient: { key: string; client: GoogleGenAI } | null = null;

function getAiClient(apiKey: string): GoogleGenAI {
  if (!cachedAiClient || cachedAiClient.key !== apiKey) {
    cachedAiClient = {
      key: apiKey,
      client: new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      }),
    };
  }
  return cachedAiClient.client;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: Content[],
  systemInstruction: string,
  sessionState: { preferredModel?: string }
): Promise<GenerateContentResponse> {
  const orderedPool: ModelAttemptConfig[] = [];

  if (sessionState.preferredModel) {
    const pref = MODEL_POOL.find((m) => m.model === sessionState.preferredModel);
    if (pref) orderedPool.push(pref);
  }
  for (const cfg of MODEL_POOL) {
    if (!orderedPool.some((m) => m.model === cfg.model) && !isModelCoolingDown(cfg.model)) {
      orderedPool.push(cfg);
    }
  }
  for (const cfg of MODEL_POOL) {
    if (!orderedPool.some((m) => m.model === cfg.model)) {
      orderedPool.push(cfg);
    }
  }

  let lastErr: unknown;
  const maxPasses = 2;

  for (let pass = 0; pass < maxPasses; pass++) {
    for (const step of orderedPool) {
      try {
        const res = await ai.models.generateContent({
          model: step.model,
          contents,
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: FUNCTION_DECLARATIONS }],
            thinkingConfig: { thinkingLevel: step.thinkingLevel },
            abortSignal: AbortSignal.timeout(step.timeoutMs),
          },
        });
        sessionState.preferredModel = step.model;
        return res;
      } catch (err) {
        lastErr = err;
        const retryable = isRetryableUpstreamError(err);
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[NovaJewels Gemini ${step.model}] attempt failed (pass ${pass + 1}):`, msg);

        if (!retryable) {
          throw err;
        }
        modelCooldownUntil.set(step.model, Date.now() + MODEL_COOLDOWN_MS);
      }
    }

    if (pass < maxPasses - 1) {
      const backoffMs = 650 + Math.floor(Math.random() * 250);
      await sleep(backoffMs);
    }
  }

  throw lastErr;
}

function buildSuggestedPrompts(
  cartCount: number,
  hasProducts: boolean
): string[] {
  if (cartCount > 0 && hasProducts) {
    return ['View my bag totals', 'Proceed to checkout', 'Compare with another piece'];
  }
  if (cartCount > 0) {
    return ['Proceed to checkout', 'Suggest a matching ring', 'Free delivery threshold?'];
  }
  if (hasProducts) {
    return ['Show rings sizes 10–22', 'Shipping & WhatsApp checkout', 'Compare best sellers'];
  }
  return [
    'Show rings under PKR 15,000',
    'What are your best sellers?',
    'Compare Royal Solitaire vs Vespera Band',
    'How does WhatsApp checkout work?',
  ];
}

async function startServer() {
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
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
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

  app.post('/api/assistant/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          'The Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable the AI Shopping Assistant.',
      });
      return;
    }

    const payload = req.body as AssistantRequestPayload | undefined;
    if (!payload || typeof payload.message !== 'string' || !payload.message.trim()) {
      res.status(400).json({
        code: 'INVALID_REQUEST',
        error: 'Please enter a message for the NovaJewels Shopping Assistant.',
      });
      return;
    }

    let liveProducts: Product[] = PRODUCTS;
    let liveCategories: CategoryInfo[] = CATEGORIES;
    let liveWhatsappNumber = '923182391065';
    let liveEmail = STORE_POLICIES.email;
    let livePhoneDisplay = STORE_POLICIES.phoneDisplay;
    let liveFreeThreshold = STORE_POLICIES.freeShippingThreshold;
    let liveStandardShipping = STORE_POLICIES.standardShippingFee;

    try {
      const snap = await getStorefrontSnapshot();
      if (snap.products.length > 0) liveProducts = snap.products;
      if (snap.categories.length > 0) liveCategories = snap.categories;
      liveWhatsappNumber = snap.settings.contact.whatsappNumber.replace(/\D/g, '') || liveWhatsappNumber;
      liveEmail = snap.settings.contact.email || liveEmail;
      livePhoneDisplay = snap.settings.contact.whatsappDisplay || livePhoneDisplay;
      liveFreeThreshold = snap.settings.content.freeShippingThreshold || liveFreeThreshold;
      liveStandardShipping = snap.settings.content.standardShippingFee ?? liveStandardShipping;
    } catch {
      // Gracefully continue with bundled catalog snapshot
    }

    const ai = getAiClient(apiKey);

    const systemInstruction = buildSystemInstruction(
      payload,
      liveProducts,
      liveCategories,
      liveEmail,
      livePhoneDisplay,
      liveFreeThreshold,
      liveStandardShipping
    );
    const historyContents: Content[] = (payload.history || [])
      .slice(-6)
      .filter((m) => m.text && m.text.trim())
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text.slice(0, 450) }],
      }));

    const contents: Content[] = [
      ...historyContents,
      { role: 'user', parts: [{ text: payload.message.trim() }] },
    ];

    const collectedProductIds = new Set<string>();
    const collectedComparisonIds = new Set<string>();
    const clientActions: AssistantAction[] = [];
    let workingCart: CartItem[] = [...(payload.context?.cartItems || [])];
    let whatsappUrlFromTool: string | undefined;

  try {
    const modelState: { preferredModel?: string } = {};
    let response = await generateWithRetry(ai, contents, systemInstruction, modelState);

      for (let round = 0; round < 4; round++) {
        const functionCalls = response.functionCalls;
        if (!functionCalls || functionCalls.length === 0) {
          break;
        }

        const modelContent = response.candidates?.[0]?.content;
        if (modelContent) {
          contents.push(modelContent);
        }

        const functionResponseParts = functionCalls.map((call) => {
          const args = (call.args || {}) as Record<string, unknown>;
          let toolResult: Record<string, unknown> = {};

          switch (call.name) {
            case 'search_products': {
              const rawQuery = String(args.query || '').trim().toLowerCase();
              let cat = String(args.category || '').trim().toLowerCase();
              const minPrice = typeof args.minPrice === 'number' ? args.minPrice : undefined;
              const maxPrice = typeof args.maxPrice === 'number' ? args.maxPrice : undefined;
              const size = String(args.size || '').trim().toLowerCase();
              const onlyBestSellers = Boolean(args.onlyBestSellers);
              const onlyNewArrivals = Boolean(args.onlyNewArrivals);
              const sortBy = String(args.sortBy || 'relevance');

              const rawTokens = rawQuery.split(/\s+/).filter(Boolean);
              if ((!cat || cat === 'all') && rawTokens.length > 0) {
                const inferred = inferCategoryFromTokens(rawTokens);
                if (inferred) cat = inferred;
              }

              const meaningfulTokens = rawTokens
                .map(stemToken)
                .filter((t) => t.length > 1 && !SEARCH_NOISE_WORDS.has(t));

              const structuralPool = liveProducts.filter((p) => {
                if (cat && cat !== 'all' && p.category !== cat) return false;
                if (minPrice !== undefined && p.price < minPrice) return false;
                if (maxPrice !== undefined && p.price > maxPrice) return false;
                if (onlyBestSellers && !p.isBestSeller) return false;
                if (onlyNewArrivals && !p.isNewArrival) return false;
                if (size && !p.sizes.some((s) => s.toLowerCase().includes(size))) {
                  return false;
                }
                return true;
              });

              const buildHay = (p: Product) =>
                [
                  p.name,
                  p.sku,
                  p.categoryLabel,
                  p.category,
                  p.description,
                  p.specs.gemstone,
                  p.specs.plating,
                  p.specs.purity,
                  ...p.craftDetails,
                ]
                  .join(' ')
                  .toLowerCase();

              let matchedWithScores = structuralPool.map((p) => {
                if (meaningfulTokens.length === 0) {
                  return { product: p, score: 1 };
                }
                const hay = buildHay(p);
                let hits = 0;
                for (const t of meaningfulTokens) {
                  if (hay.includes(t)) hits += 1;
                }
                return { product: p, score: hits };
              });

              if (meaningfulTokens.length > 0) {
                const strictHits = matchedWithScores.filter((m) => m.score > 0);
                if (strictHits.length > 0) {
                  matchedWithScores = strictHits.sort((a, b) => b.score - a.score);
                } else if (
                  !cat &&
                  minPrice === undefined &&
                  maxPrice === undefined &&
                  !size &&
                  !onlyBestSellers &&
                  !onlyNewArrivals
                ) {
                  matchedWithScores = [];
                }
              }

              const sorted = matchedWithScores.map((m) => m.product);
              if (sortBy === 'price-asc') {
                sorted.sort((a, b) => a.price - b.price);
              } else if (sortBy === 'price-desc') {
                sorted.sort((a, b) => b.price - a.price);
              }

              sorted.slice(0, 6).forEach((p) => collectedProductIds.add(p.id));
              toolResult = {
                count: sorted.length,
                products: sorted.slice(0, 6).map(serializeProductBrief),
              };
              break;
            }

            case 'get_product_details': {
              const prod = resolveProduct(String(args.productIdOrName || ''), liveProducts);
              if (!prod) {
                toolResult = { found: false, message: 'No matching NovaJewels product found.' };
              } else {
                collectedProductIds.add(prod.id);
                toolResult = {
                  found: true,
                  product: {
                    ...serializeProductBrief(prod),
                    craftDetails: prod.craftDetails,
                    specs: prod.specs,
                  },
                };
              }
              break;
            }

            case 'compare_products': {
              const rawIds = Array.isArray(args.productIdentifiers)
                ? args.productIdentifiers.map(String)
                : [];
              const found = rawIds
                .map((id) => resolveProduct(id, liveProducts))
                .filter((p): p is Product => Boolean(p));
              found.forEach((p) => {
                collectedComparisonIds.add(p.id);
                collectedProductIds.add(p.id);
              });
              toolResult = {
                comparedCount: found.length,
                products: found.map((p) => ({
                  ...serializeProductBrief(p),
                  specs: p.specs,
                  craftDetails: p.craftDetails,
                })),
              };
              break;
            }

            case 'add_to_cart': {
              const prod = resolveProduct(String(args.productIdOrName || ''), liveProducts);
              if (!prod) {
                toolResult = { success: false, message: 'Product not found in NovaJewels catalog.' };
                break;
              }
              const resolvedSize = matchSize(prod, String(args.selectedSize || ''));
              const qty =
                typeof args.quantity === 'number' && args.quantity >= 1
                  ? Math.min(10, Math.floor(args.quantity))
                  : 1;

              const existingIdx = workingCart.findIndex(
                (i) => i.productId === prod.id && i.selectedSize === resolvedSize
              );
              if (existingIdx >= 0) {
                workingCart = workingCart.map((item, idx) =>
                  idx === existingIdx ? { ...item, quantity: item.quantity + qty } : item
                );
              } else {
                workingCart = [
                  ...workingCart,
                  {
                    productId: prod.id,
                    name: prod.name,
                    sku: prod.sku,
                    categoryLabel: prod.categoryLabel,
                    price: prod.price,
                    image: prod.image,
                    selectedSize: resolvedSize,
                    quantity: qty,
                  },
                ];
              }

              collectedProductIds.add(prod.id);
              clientActions.push({
                type: 'add_to_cart',
                productId: prod.id,
                selectedSize: resolvedSize,
                quantity: qty,
              });

              toolResult = {
                success: true,
                added: {
                  productId: prod.id,
                  name: prod.name,
                  selectedSize: resolvedSize,
                  quantity: qty,
                  unitPrice: formatPkr(prod.price),
                },
                cartSummary: computeCartTotals(workingCart),
              };
              break;
            }

            case 'update_cart_item': {
              const target = String(args.productIdOrName || '').trim().toLowerCase();
              const reqSize = String(args.selectedSize || '').trim().toLowerCase();
              const newQty =
                typeof args.quantity === 'number' ? Math.max(0, Math.floor(args.quantity)) : 1;

              const resolvedProd = resolveProduct(target, liveProducts);
              const match = workingCart.find((item) => {
                const idMatch =
                  item.productId.toLowerCase() === target ||
                  item.sku.toLowerCase() === target ||
                  item.name.toLowerCase().includes(target) ||
                  (resolvedProd && item.productId === resolvedProd.id);
                if (!idMatch) return false;
                if (reqSize) {
                  return item.selectedSize.toLowerCase().includes(reqSize);
                }
                return true;
              });

              if (!match) {
                toolResult = { success: false, message: 'That item is not currently in the bag.' };
                break;
              }

              if (newQty <= 0) {
                workingCart = workingCart.filter(
                  (i) => !(i.productId === match.productId && i.selectedSize === match.selectedSize)
                );
                clientActions.push({
                  type: 'remove_from_cart',
                  productId: match.productId,
                  selectedSize: match.selectedSize,
                });
              } else {
                workingCart = workingCart.map((i) =>
                  i.productId === match.productId && i.selectedSize === match.selectedSize
                    ? { ...i, quantity: newQty }
                    : i
                );
                clientActions.push({
                  type: 'update_cart_item',
                  productId: match.productId,
                  selectedSize: match.selectedSize,
                  quantity: newQty,
                });
              }

              toolResult = {
                success: true,
                updatedProduct: match.name,
                selectedSize: match.selectedSize,
                quantity: newQty,
                cartSummary: computeCartTotals(workingCart),
              };
              break;
            }

            case 'remove_from_cart': {
              const target = String(args.productIdOrName || '').trim().toLowerCase();
              const reqSize = String(args.selectedSize || '').trim().toLowerCase();
              const resolvedProd = resolveProduct(target, liveProducts);

              const match = workingCart.find((item) => {
                const idMatch =
                  item.productId.toLowerCase() === target ||
                  item.sku.toLowerCase() === target ||
                  item.name.toLowerCase().includes(target) ||
                  (resolvedProd && item.productId === resolvedProd.id);
                if (!idMatch) return false;
                if (reqSize) {
                  return item.selectedSize.toLowerCase().includes(reqSize);
                }
                return true;
              });

              if (!match) {
                toolResult = { success: false, message: 'Item was not found in the shopping bag.' };
                break;
              }

              workingCart = workingCart.filter(
                (i) => !(i.productId === match.productId && i.selectedSize === match.selectedSize)
              );
              clientActions.push({
                type: 'remove_from_cart',
                productId: match.productId,
                selectedSize: match.selectedSize,
              });

              toolResult = {
                success: true,
                removed: match.name,
                selectedSize: match.selectedSize,
                cartSummary: computeCartTotals(workingCart),
              };
              break;
            }

            case 'get_cart_summary': {
              toolResult = {
                items: workingCart.map((i) => ({
                  ...i,
                  unitPriceFormatted: formatPkr(i.price),
                  lineTotalFormatted: formatPkr(i.price * i.quantity),
                })),
                totals: computeCartTotals(workingCart),
              };
              break;
            }

            case 'navigate_store': {
              const target = String(args.target || '').trim().toLowerCase();
              if (target === 'cart') {
                clientActions.push({ type: 'open_cart' });
                toolResult = { executed: true, opened: 'Shopping Bag Drawer', totals: computeCartTotals(workingCart) };
              } else if (target === 'checkout') {
                if (workingCart.length === 0) {
                  toolResult = {
                    executed: false,
                    reason:
                      'The shopping bag is currently empty. Ask the customer which piece they would like to add first.',
                  };
                } else {
                  clientActions.push({ type: 'open_checkout' });
                  toolResult = {
                    executed: true,
                    opened: 'Checkout & WhatsApp Order Modal',
                    totals: computeCartTotals(workingCart),
                  };
                }
              } else if (target === 'whatsapp') {
                const msg =
                  'Hello NovaJewels Concierge, I would like assistance choosing a 925 Sterling Silver piece.';
                whatsappUrlFromTool = `https://api.whatsapp.com/send?phone=${liveWhatsappNumber}&text=${encodeURIComponent(
                  msg
                )}`;
                clientActions.push({ type: 'open_whatsapp', message: msg });
                toolResult = { executed: true, whatsappUrl: whatsappUrlFromTool };
              } else if (target === 'product') {
                const prod = resolveProduct(String(args.productIdOrName || ''), liveProducts);
                if (!prod) {
                  toolResult = { executed: false, reason: 'Product not found.' };
                } else {
                  collectedProductIds.add(prod.id);
                  clientActions.push({
                    type: 'navigate',
                    route: { page: 'product', productId: prod.id },
                  });
                  toolResult = { executed: true, navigatedTo: prod.name };
                }
              } else if (target === 'shop') {
                const catArg = String(args.category || 'all').trim().toLowerCase();
                const validCat =
                  catArg === 'all' || liveCategories.some((c) => c.slug === catArg) || getCategoryBySlug(catArg)
                    ? (catArg as CategorySlug | 'all')
                    : 'all';
                clientActions.push({
                  type: 'navigate',
                  route: { page: 'shop', category: validCat },
                });
                toolResult = { executed: true, navigatedTo: `Collections (${validCat})` };
              } else if (
                target === 'home' ||
                target === 'about' ||
                target === 'contact' ||
                target === 'wishlist'
              ) {
                clientActions.push({
                  type: 'navigate',
                  route: { page: target },
                });
                toolResult = { executed: true, navigatedTo: target };
              } else {
                toolResult = { executed: false, reason: `Unknown destination: ${target}` };
              }
              break;
            }

            default:
              toolResult = { error: `Unknown tool: ${call.name}` };
          }

          return {
            functionResponse: {
              id: call.id,
              name: call.name,
              response: toolResult,
            },
          };
        });

        contents.push({
          role: 'user',
          parts: functionResponseParts,
        });

        response = await generateWithRetry(ai, contents, systemInstruction, modelState);
      }

      const replyText =
        response.text?.trim() ||
        'I have updated your request. How else can I assist with your 925 sterling silver selection?';

      if (collectedProductIds.size === 0) {
        const replyLower = replyText.toLowerCase();
        for (const p of liveProducts) {
          if (
            replyLower.includes(p.name.toLowerCase()) ||
            replyLower.includes(p.sku.toLowerCase())
          ) {
            collectedProductIds.add(p.id);
          }
        }
      }

      const payloadOut: AssistantResponsePayload = {
        reply: replyText,
        productIds: Array.from(collectedProductIds),
        comparisonIds: Array.from(collectedComparisonIds),
        actions: clientActions,
        suggestedPrompts: buildSuggestedPrompts(
          workingCart.reduce((sum, i) => sum + i.quantity, 0),
          collectedProductIds.size > 0
        ),
        ...(whatsappUrlFromTool ? { whatsappUrl: whatsappUrlFromTool } : {}),
      };

      res.json(payloadOut);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[NovaJewels Assistant Error]', msg);

      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
        res.status(403).json({
          code: 'API_KEY_INVALID',
          error:
            'The Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          error:
            'The AI assistant is temporarily busy due to high demand. Please wait a moment and try again.',
        });
        return;
      }

      res.status(502).json({
        code: 'UPSTREAM_ERROR',
        error:
          'Unable to reach the NovaJewels AI Shopping Assistant right now. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NovaJewels server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NovaJewels server:', err);
  process.exit(1);
});
