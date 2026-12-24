import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { formatPrice } from '../services/commerceService';
import { PageRoute, Product } from '../types/store';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface ProductDetailPageProps {
  product: Product;
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, selectedSize: string) => void;
  onBuyNow: (product: Product, selectedSize: string) => void;
}

export function ProductDetailPage({
  product,
  wishlistIds,
  onNavigate,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const { products, buildWhatsAppUrl } = useStorefront();
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setActiveViewIdx(0);
    setSelectedSize(product.sizes[0] || 'Standard');
    setAddedFeedback(false);
  }, [product.id, product.sizes]);

  const activeView = product.views[activeViewIdx] || product.views[0];
  const isWishlisted = wishlistIds.includes(product.id);

  const relatedProducts = products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => (a.category === product.category ? -1 : b.category === product.category ? 1 : 0))
    .slice(0, 3);

  const handleAddToCart = () => {
    onAddToCart(product, selectedSize);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const whatsappInquiryUrl = buildWhatsAppUrl(
    `Hello NovaJewels Concierge, I have a question regarding the ${product.name} (${product.sku}, ${selectedSize}).`
  );

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E4E4E7] bg-[#F4F4F5]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#71717A] min-w-0 truncate">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#0B0B0C] cursor-pointer shrink-0"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: product.category })}
              className="hover:text-[#0B0B0C] cursor-pointer truncate"
            >
              {product.categoryLabel}
            </button>
            <span aria-hidden="true" className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-[#0B0B0C] font-medium truncate">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop', category: product.category })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#0B0B0C] whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back<span className="hidden sm:inline"> to {product.categoryLabel}</span></span>
          </button>
        </div>
      </div>

      {/* Main Contiguous Purchase Module */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
          {/* Left: Sticky Multi-View Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-3 sm:space-y-4">
            <div className="relative aspect-[4/3] w-full bg-[#F4F4F5] border border-[#E4E4E7] overflow-hidden">
              <SafeImage
                src={activeView?.image || product.image}
                alt={product.name}
                className="w-full h-full"
                loading="eager"
                objectFit={activeView?.objectFit ?? product.imageFit ?? 'cover'}
                objectPosition={activeView?.objectPosition || '50% 50%'}
                zoomScale={activeView?.zoomScale || 1}
                fallbackTitle={product.name}
              />
            </div>

            {/* Multiple Views Thumbnail Selector (Images Only) */}
            {product.views.length > 1 && (
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {product.views.map((view, idx) => {
                  const active = idx === activeViewIdx;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setActiveViewIdx(idx)}
                      aria-label={`${product.name} view ${idx + 1}`}
                      aria-pressed={active}
                      className={`group border transition-all cursor-pointer ${
                        active
                          ? 'border-[#0B0B0C] ring-1 ring-[#0B0B0C]'
                          : 'border-[#E4E4E7] hover:border-[#A1A1AA]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full bg-[#F4F4F5] overflow-hidden">
                        <SafeImage
                          src={view.image}
                          alt={`${product.name} view ${idx + 1}`}
                          className="w-full h-full"
                          objectFit={view.objectFit ?? 'cover'}
                          objectPosition={view.objectPosition}
                          zoomScale={view.zoomScale}
                          fallbackTitle={product.name}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Sticky Purchase & 925 Information Module */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-7 min-w-0">
            <div className="space-y-3 border-b border-[#E4E4E7] pb-5 sm:pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A]">
                <span>
                  {product.categoryLabel} <span aria-hidden="true">·</span> {product.sku}
                </span>
                <span className="font-medium text-[#0B0B0C]">
                  {product.inStock ? 'In Stock — Ready to Ship' : 'Made to Order'}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0B0B0C] leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums pt-1">
                <span className="text-2xl font-semibold text-[#0B0B0C]">
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-[#A1A1AA] line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
                <span className="text-xs text-[#71717A]">Solid 925 Sterling Silver</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
              {product.description}
            </p>

            {/* Size / Length Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#3F3F46]">
                  {product.sizeLabel}
                </span>
                <span className="text-[#71717A]">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const selected = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 min-w-[44px] min-h-[40px] py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-[#0B0B0C] text-white border-[#0B0B0C]'
                          : 'bg-white text-[#0B0B0C] border-[#D4D4D8] hover:border-[#0B0B0C]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Purchase CTAs: Add to Cart + Buy Now + Wishlist */}
            <div className="space-y-3 pt-1">
              <div className="flex gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 min-h-[46px] py-3.5 px-5 bg-[#0B0B0C] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`w-12 min-h-[46px] border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isWishlisted
                      ? 'border-[#0B0B0C] bg-[#F4F4F5] text-[#0B0B0C]'
                      : 'border-[#D4D4D8] text-[#52525B] hover:border-[#0B0B0C] hover:text-[#0B0B0C]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#0B0B0C]' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow(product, selectedSize)}
                className="w-full min-h-[46px] py-3.5 px-5 border border-[#0B0B0C] bg-white text-[#0B0B0C] text-xs font-medium tracking-wider uppercase hover:bg-[#F4F4F5] transition-colors cursor-pointer"
              >
                Buy Now
              </button>

              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-3 px-4 bg-[#F4F4F5] border border-[#E4E4E7] text-xs font-medium text-[#3F3F46] hover:text-[#0B0B0C] hover:border-[#A1A1AA] transition-colors inline-flex items-center justify-center gap-2 text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Ask a Silver Specialist on WhatsApp</span>
              </a>
            </div>

            {/* Craftsmanship Highlights */}
            <div className="pt-4 border-t border-[#E4E4E7] space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Piece Details
              </h2>
              <ul className="space-y-2 text-sm text-[#3F3F46]">
                {product.craftDetails.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#71717A] shrink-0 mt-1" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 925 Sterling Silver Information Table */}
            <div className="bg-[#F4F4F5] border border-[#E4E4E7] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0B0B0C] shrink-0" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B0B0C]">
                  925 Sterling Silver Specifications
                </h2>
              </div>

              <dl className="divide-y divide-[#D4D4D8] text-xs">
                {[
                  { label: 'Metal Purity', value: product.specs.purity },
                  { label: 'Surface Finish', value: product.specs.plating },
                  { label: 'Silver Weight', value: product.specs.weightGrams },
                  { label: 'Stone / Setting', value: product.specs.gemstone },
                  { label: 'Dimensions', value: product.specs.dimensions },
                  ...(product.specs.availableSizes
                    ? [{ label: 'Available Sizes', value: product.specs.availableSizes }]
                    : []),
                  { label: 'Hallmark', value: product.specs.hallmark },
                ].map((row) => (
                  <div key={row.label} className="py-2 flex items-baseline justify-between gap-4">
                    <dt className="text-[#71717A] shrink-0">{row.label}</dt>
                    <dd className="text-[#0B0B0C] font-medium text-right tabular-nums break-words min-w-0">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-xs text-[#71717A] pt-1 leading-relaxed">
                Care: {product.specs.careNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related 925 Pieces */}
      <section className="bg-[#F4F4F5] border-t border-[#E4E4E7] py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between gap-4 mb-7 sm:mb-8">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A] mb-1">
                Harmonized Styling
              </p>
              <h2 className="font-display text-3xl font-medium text-[#0B0B0C]">
                Complementary 925 Pieces
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                isWishlisted={wishlistIds.includes(rel.id)}
                onSelectProduct={(id) => onNavigate({ page: 'product', productId: id })}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={(p) => onAddToCart(p, p.sizes[0] || 'Standard')}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
