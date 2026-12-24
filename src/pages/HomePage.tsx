import { useState } from 'react';
import {
  ArrowRight,
  Award,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { PageRoute, Product } from '../types/store';
import { HeroVideoBackground } from '../components/HeroVideoBackground';
import { SafeImage } from '../components/SafeImage';
import { CoverCtaSplitText } from '../components/CoverCtaSplitText';
import { InfiniteCollectionSlider } from '../components/InfiniteCollectionSlider';
import { ProductCardSlider } from '../components/ProductCardSlider';

interface HomePageProps {
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

const PILLAR_ICONS = [Award, Sparkles, ShieldCheck, Truck];

export function HomePage({
  wishlistIds,
  onNavigate,
  onToggleWishlist,
  onQuickAdd,
}: HomePageProps) {
  const { categories, products, settings } = useStorefront();
  const [showcaseTab, setShowcaseTab] = useState<'best-sellers' | 'new-arrivals'>('best-sellers');

  const hp = settings.homepage;
  const bestSellers = products.filter((p) => p.isBestSeller);
  const newArrivals = products.filter((p) => p.isNewArrival);
  const displayedProducts = showcaseTab === 'best-sellers' ? bestSellers : newArrivals;
  const whyPillars = settings.content.whyChoosePillars || [];

  const orderedSections = [...(hp.sections || [])]
    .filter((s) => s.visible !== false)
    .sort((a, b) => a.order - b.order);

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <section
            key="hero"
            className="bg-white border-b border-[#E4E4E7]"
            aria-label="NovaJewels 925 Sterling Silver Showcase"
          >
            <div className="relative w-full min-h-[370px] sm:h-[500px] lg:h-[min(76vh,680px)] overflow-hidden bg-[#0B0B0C] flex flex-col">
              {hp.heroMode === 'image' ? (
                <SafeImage
                  src={hp.heroImageUrl || hp.heroPosterUrl}
                  alt={hp.heroHeading || 'NovaJewels 925 Sterling Silver'}
                  className="w-full h-full object-cover absolute inset-0"
                  loading="eager"
                  fallbackTitle="NovaJewels Showcase"
                />
              ) : (
                <HeroVideoBackground
                  src={hp.heroVideoUrl}
                  poster={hp.heroPosterUrl}
                />
              )}

              {/* Subtle bottom vignette so Shop Now and Explore Our Craft stay crisp over video */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 bg-gradient-to-b from-transparent via-transparent to-[#0B0B0C]/55 pointer-events-none"
              />

              {/* Cover CTAs Overlaid Inside Hero Video */}
              <div className="relative z-20 flex-1 flex flex-col justify-end pb-6 sm:pb-8 lg:pb-9">
                {hp.heroShowTextOverlay ? (
                  <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-10 mb-5">
                    <h1 className="font-display text-3xl sm:text-5xl font-medium text-white tracking-tight drop-shadow">
                      {hp.heroHeading}
                    </h1>
                    {hp.heroSubheading && (
                      <p className="text-sm sm:text-base text-white/85 mt-2 max-w-xl drop-shadow">
                        {hp.heroSubheading}
                      </p>
                    )}
                  </div>
                ) : (
                  <h1 className="sr-only">
                    {hp.heroHeading || 'NOVA JEWELS'} — {hp.heroSubheading || '925 Sterling Silver Jewelry'}
                  </h1>
                )}
                <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-10">
                  <div className="max-w-xl text-white">
                    <CoverCtaSplitText
                      onShopNow={() => onNavigate({ page: 'shop', category: 'all' })}
                      onExploreCraft={() => onNavigate({ page: 'about' })}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'collections':
        return (
          <section
            key="collections"
            className="py-12 sm:py-16 lg:py-20 bg-[#FAFAFA] border-b border-[#E4E4E7]"
          >
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-10">
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A]">
                    {hp.collectionsEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B0B0C]">
                    {hp.collectionsHeading}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: 'all' })}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0C] hover:text-[#71717A] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto py-1 cursor-pointer"
                >
                  <span>Browse Full Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <InfiniteCollectionSlider
                categories={categories}
                onSelectCategory={(category) =>
                  onNavigate({ page: 'shop', category })
                }
              />
            </div>
          </section>
        );

      case 'showcase':
        return (
          <section
            key="showcase"
            className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E4E4E7]"
          >
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
                <div className="space-y-1.5 sm:space-y-2">
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A]">
                    {hp.showcaseEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B0B0C]">
                    {showcaseTab === 'best-sellers'
                      ? hp.showcaseBestSellersHeading
                      : hp.showcaseNewArrivalsHeading}
                  </h2>
                </div>

                {/* Clean Segmented Toggle Control */}
                <div
                  role="tablist"
                  aria-label="Product highlight filter"
                  className="grid grid-cols-2 sm:inline-flex items-center p-1 bg-[#E4E4E7] border border-[#D4D4D8] w-full sm:w-fit"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={showcaseTab === 'best-sellers'}
                    onClick={() => setShowcaseTab('best-sellers')}
                    className={`px-4 min-h-[38px] py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showcaseTab === 'best-sellers'
                        ? 'bg-[#0B0B0C] text-white'
                        : 'text-[#52525B] hover:text-[#0B0B0C]'
                    }`}
                  >
                    Best Sellers
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={showcaseTab === 'new-arrivals'}
                    onClick={() => setShowcaseTab('new-arrivals')}
                    className={`px-4 min-h-[38px] py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showcaseTab === 'new-arrivals'
                        ? 'bg-[#0B0B0C] text-white'
                        : 'text-[#52525B] hover:text-[#0B0B0C]'
                    }`}
                  >
                    New Arrivals
                  </button>
                </div>
              </div>

              <ProductCardSlider
                key={`${showcaseTab}-${displayedProducts.length}`}
                products={displayedProducts}
                wishlistIds={wishlistIds}
                onSelectProduct={(id) => onNavigate({ page: 'product', productId: id })}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            </div>
          </section>
        );

      case 'standards':
        return (
          <section key="standards" className="py-12 sm:py-16 lg:py-20 bg-white">
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-stretch">
                <div className="lg:col-span-5">
                  <div className="aspect-[4/3] lg:aspect-auto lg:h-full border border-[#E4E4E7]">
                    <SafeImage
                      src={hp.standardsImageUrl}
                      alt="NovaJewels silversmith workbench with 925 sterling silver ring, jeweler loupe, and precision calipers"
                      className="w-full h-full"
                      fallbackTitle="NovaJewels Silversmith Atelier"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-center space-y-6 sm:space-y-8">
                  <div className="space-y-2.5 sm:space-y-3">
                    <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A]">
                      {hp.standardsEyebrow}
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B0B0C]">
                      {hp.standardsHeading}
                    </h2>
                    <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-2xl">
                      {hp.standardsDescription}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    {whyPillars.map((pillar, idx) => {
                      const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                      return (
                        <div key={pillar.title} className="p-4 sm:p-5 bg-[#F4F4F5] border border-[#E4E4E7] space-y-2">
                          <Icon className="w-5 h-5 text-[#0B0B0C]" strokeWidth={1.5} />
                          <h3 className="font-sans text-sm font-semibold text-[#0B0B0C]">
                            {pillar.title}
                          </h3>
                          <p className="text-sm text-[#52525B] leading-relaxed">{pillar.text}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return <div>{orderedSections.map((s) => renderSection(s.id))}</div>;
}
