import {
  ATELIER_WORKBENCH_IMAGE,
  HERO_CAMPAIGN_IMAGE,
  HERO_CAROUSEL_SLIDES,
} from '../data/products.ts';
import type { SiteSettingsMap } from '../types/admin.ts';

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  homepage: {
    heroMode: 'video',
    heroVideoUrl: '/assets/aistudio/Jewellery_commercial_master_prompt_cd0d8cd0__1__0a435e6a.mp4',
    heroImageUrl: HERO_CAMPAIGN_IMAGE,
    heroPosterUrl: HERO_CAROUSEL_SLIDES[0]?.image || HERO_CAMPAIGN_IMAGE,
    heroHeading: 'NOVA JEWELS',
    heroSubheading: '925 Sterling Silver & Lab-Grown Moissanite',
    heroShowTextOverlay: false,
    primaryCtaLabel: 'Shop Now',
    secondaryCtaLabel: 'Explore Our Craft',
    collectionsEyebrow: 'Curated Categories',
    collectionsHeading: 'Featured 925 Collections',
    showcaseEyebrow: 'CUSTOMER FAVORITES',
    showcaseBestSellersHeading: 'Best-Selling 925 Signatures',
    showcaseNewArrivalsHeading: 'New Sterling Arrivals',
    standardsEyebrow: 'The 925 Standard',
    standardsHeading: 'Why Choose NovaJewels',
    standardsDescription:
      'Every NovaJewels piece is made to order in genuine 925 sterling silver (92.5% pure silver), set with GRA-certified lab-grown moissanite, American zircon, or natural-inspired gemstones, and finished with protective rhodium polish.',
    standardsImageUrl: ATELIER_WORKBENCH_IMAGE,
    promoBannerEnabled: false,
    promoBannerText: '',
    slides: HERO_CAROUSEL_SLIDES.map((s) => ({
      id: s.id,
      image: s.image,
      alt: s.alt,
      label: s.label,
      category: String(s.category),
    })),
    sections: [
      { id: 'hero', label: 'Hero Showcase', visible: true, order: 0 },
      { id: 'collections', label: 'Featured 925 Collections', visible: true, order: 1 },
      { id: 'showcase', label: 'Best Sellers & New Arrivals', visible: true, order: 2 },
      { id: 'standards', label: 'Why Choose NovaJewels', visible: true, order: 3 },
    ],
  },
  branding: {
    brandName: 'NovaJewels',
    headerWordmark: 'NOVA JEWELS',
    logoUrl: '/assets/aistudio/2_20261016_004628_0005_9a694faa.png',
    faviconUrl: '/assets/aistudio/2_20261016_004628_0005_9a694faa.png',
    tagline: '925 Sterling Silver Jewelry',
    footerSummary:
      'Genuine 925 sterling silver jewelry with lab-grown moissanite & American zircon, finished in anti-tarnish rhodium polish for everyday wear and special gifting.',
    footerTrustLine: 'Hallmarked 925 Silver · Anti-Tarnish · Nationwide COD',
    copyrightLine: `© ${new Date().getFullYear()} NovaJewels. All rights reserved.`,
    footerStandardsLine: 'Solid 925 Sterling Silver · Rhodium Protected · Certified Craftsmanship',
  },
  content: {
    aboutEyebrow: 'ABOUT NOVA JEWELS',
    aboutHeading: 'Dedicated Exclusively to Genuine 925 Sterling Silver',
    aboutDescription:
      'NovaJewels creates timeless jewelry in genuine 925 sterling silver (92.5% pure silver). Each piece is set with GRA-certified lab-grown moissanite, American zircon, or colored gemstones, and finished with anti-tarnish rhodium polish for lasting shine and everyday comfort.',
    aboutImageUrl: ATELIER_WORKBENCH_IMAGE,
    aboutCtaLabel: 'Explore 925 Collections',
    materialEyebrow: 'Material Integrity',
    materialHeading: 'What Defines True 925 Sterling',
    materialDescription:
      'Pure 999 silver is too soft for daily jewelry and stone settings. By blending 92.5% pure silver with 7.5% strong alloy, 925 sterling silver gives lasting durability while keeping its bright, natural shine.',
    materialPillars: [
      {
        title: 'Certified 925 Silver',
        text: 'Every ring, clasp, and ear post is stamped 925 and verified for 92.5% pure silver content.',
      },
      {
        title: 'Rhodium Polish Protection',
        text: 'Protective rhodium plating gives a bright white shine and helps prevent tarnishing during everyday wear.',
      },
      {
        title: 'Skin-Friendly & Allergy-Free',
        text: 'Pure 925 sterling silver with no harsh metals—100% nickel-free and safe for sensitive skin all day.',
      },
      {
        title: 'GRA Certified & COD Ready',
        text: 'Moissanite pieces come with a GRA certificate, protective gift packaging, and Cash on Delivery across Pakistan.',
      },
    ],
    whyChoosePillars: [
      {
        title: 'Certified 925 Hallmark',
        text: 'Each ring, clasp, and post is individually stamped 925 and verified for 92.5% pure silver content.',
      },
      {
        title: 'White Rhodium Protection',
        text: 'Rhodium plating adds extra shine, scratch resistance, and helps protect against tarnishing and everyday wear.',
      },
      {
        title: 'Hypoallergenic & Nickel-Free',
        text: 'Gentle on sensitive skin—crafted from pure 925 sterling silver with no harsh metals, so you can wear it comfortably every day.',
      },
      {
        title: 'GRA Certified & Nationwide COD',
        text: 'Every piece arrives in protective gift packaging with our jewelry care card, GRA certificate for moissanite designs, and Cash on Delivery across Pakistan.',
      },
    ],
    careHeading: 'Preserving Your Silver Brilliance',
    careImageUrl: HERO_CAMPAIGN_IMAGE,
    careSteps: [
      {
        title: '01. Last On, First Off',
        text: 'Put on your 925 pieces after applying lotions, fragrances, or hair products.',
      },
      {
        title: '02. Soft Cloth Buffing',
        text: 'Use the included NovaJewels microfiber silver cloth after wear to lift skin oils.',
      },
      {
        title: '03. Dry Individual Storage',
        text: 'Store chains and rings flat in their velvet compartments away from humidity.',
      },
      {
        title: '04. Avoid Chlorine & Pools',
        text: 'Remove sterling silver before swimming, hot springs, or household cleaning.',
      },
    ],
    careInstructions:
      'Put jewelry on last after perfume/lotion, wipe with the included microfiber silver cloth after wear, store flat in velvet pouches away from humidity, and remove before swimming or chlorine exposure.',
    shippingPolicy:
      'Orders across Karachi dispatch within 24–48 business hours; nationwide Pakistan insured courier delivery takes 2–4 business days.',
    returnPolicy:
      '7-day size exchange or return guarantee on unworn pieces in original NovaJewels velvet packaging with 925 tag intact.',
    freeShippingThreshold: 25000,
    standardShippingFee: 500,
    navLinks: [
      { label: 'Home', page: 'home' },
      { label: 'Collections', page: 'shop' },
      { label: 'About', page: 'about' },
      { label: 'Contact', page: 'contact' },
      { label: 'Wishlist', page: 'wishlist' },
    ],
  },
  contact: {
    email: 'novajewels925@gmail.com',
    phoneDisplay: '03182391065',
    whatsappNumber: '923182391065',
    whatsappDisplay: '0318-2391065',
    address: 'Pakistan, Karachi',
    businessHours: 'Mon – Sat · 10:00 AM – 7:00 PM',
    contactEyebrow: 'Client Customization',
    contactHeading: 'Private Consultation & Direct WhatsApp Service',
    contactDescription:
      'Reach our 925 sterling silver specialists for ring sizing assistance, custom bridal set curation, gifting advice, or order tracking.',
    whatsappCardHeading: 'Chat Directly on WhatsApp',
    whatsappCardDescription:
      'Speak directly with a NovaJewels stylist for live video piece previews, ring size checks, or rapid WhatsApp ordering.',
    whatsappButtonLabel: 'Chat on WhatsApp',
    whatsappGreetingMessage:
      'Hello NovaJewels Concierge, I would like assistance choosing a 925 Sterling Silver piece.',
    socialLinks: [
      { name: 'Facebook', handle: 'NovaJewels Official', href: 'https://facebook.com' },
      { name: 'Instagram', handle: '@novajewels.atelier', href: 'https://instagram.com' },
      { name: 'TikTok', handle: '@novajewels', href: 'https://tiktok.com' },
    ],
  },
  seo: {
    siteTitle: 'NovaJewels — 925 Sterling Silver Jewelry',
    siteDescription:
      'Genuine 925 sterling silver jewelry with GRA-certified lab-grown moissanite and American zircon, finished in anti-tarnish rhodium polish with Cash on Delivery across Pakistan.',
    homeTitle: 'NovaJewels — 925 Sterling Silver Jewelry',
    collectionsTitle: 'All 925 Collections — NovaJewels',
    aboutTitle: 'About NovaJewels — The 925 Standard',
    contactTitle: 'Contact & Ring Size Guide — NovaJewels',
  },
};
