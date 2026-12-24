import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { DEFAULT_SITE_SETTINGS } from '../db/defaults';
import { fetchStorefront } from '../services/adminApi';
import type { SaleCampaign, SiteSettingsMap } from '../types/admin';
import type { CategoryInfo, Product } from '../types/store';

interface StorefrontContextValue {
  categories: CategoryInfo[];
  products: Product[];
  activeSales: SaleCampaign[];
  settings: SiteSettingsMap;
  isLoaded: boolean;
  refreshStorefront: () => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  getCategoryBySlug: (slug: string) => CategoryInfo | undefined;
  buildWhatsAppUrl: (message: string) => string;
  calculateShippingLive: (subtotal: number) => number;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

function normalizePhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits || '923182391065';
}

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [activeSales, setActiveSales] = useState<SaleCampaign[]>([]);
  const [settings, setSettings] = useState<SiteSettingsMap>(DEFAULT_SITE_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await fetchStorefront();
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (Array.isArray(data.activeSales)) {
        setActiveSales(data.activeSales);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // Keep bundled defaults gracefully if offline or DB initializing
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  // Apply dynamic SEO metadata and favicon from admin settings
  useEffect(() => {
    if (settings.seo.siteTitle) {
      document.title = settings.seo.siteTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings.seo.siteDescription) {
      metaDesc.setAttribute('content', settings.seo.siteDescription);
    }
    const faviconUrl = settings.branding.faviconUrl;
    if (faviconUrl) {
      let iconLink = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = faviconUrl;
    }
  }, [settings.seo.siteTitle, settings.seo.siteDescription, settings.branding.faviconUrl]);

  const value = useMemo<StorefrontContextValue>(() => {
    const waNumber = normalizePhone(settings.contact.whatsappNumber);
    const freeThreshold = settings.content.freeShippingThreshold ?? 25000;
    const standardFee = settings.content.standardShippingFee ?? 500;

    return {
      categories,
      products,
      activeSales,
      settings,
      isLoaded,
      refreshStorefront,
      getProductById: (id: string) => products.find((p) => p.id === id),
      getCategoryBySlug: (slug: string) => categories.find((c) => c.slug === slug),
      buildWhatsAppUrl: (message: string) =>
        `https://api.whatsapp.com/send?phone=${waNumber}&text=${encodeURIComponent(message)}`,
      calculateShippingLive: (subtotal: number) => {
        if (subtotal <= 0) return 0;
        return subtotal >= freeThreshold ? 0 : standardFee;
      },
    };
  }, [categories, products, activeSales, settings, isLoaded, refreshStorefront]);

  return (
    <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>
  );
}

export function useStorefront(): StorefrontContextValue {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error('useStorefront must be used inside StorefrontProvider');
  }
  return ctx;
}
