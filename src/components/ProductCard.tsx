import { useState } from 'react';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../services/commerceService';
import { Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelectProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E4E4E7] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A1A1AA] hover:shadow-[0_12px_32px_rgba(11,11,12,0.08)] min-w-0">
      {/* Image Container: 4:3 consistent luxury framing */}
      <div className="relative aspect-[4/3] w-full bg-[#F4F4F5] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelectProduct(product.id)}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B0B0C]"
          aria-label={`View ${product.name}`}
        >
          <SafeImage
            src={product.image}
            alt={`${product.name} in 925 Sterling Silver`}
            className="w-full h-full"
            imgClassName="group-hover:scale-[1.03]"
            objectFit={product.imageFit ?? 'cover'}
            objectPosition={product.imagePosition ?? '50% 50%'}
            fallbackTitle={product.name}
          />
        </button>

        {/* Wishlist Icon Control */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 bg-white/95 backdrop-blur-sm border border-[#E4E4E7] flex items-center justify-center text-[#0B0B0C] hover:bg-white hover:border-[#0B0B0C] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ${
              isWishlisted ? 'fill-[#0B0B0C] text-[#0B0B0C]' : 'text-[#52525B]'
            }`}
          />
        </button>
      </div>

      {/* Product Details Body */}
      <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-4">
        <div className="space-y-1 sm:space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-xs text-[#71717A]">
            <span className="truncate">{product.categoryLabel}</span>
            {product.shortTag && (
              <span className="hidden sm:inline shrink-0 text-[#3F3F46] font-medium">
                {product.shortTag}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product.id)}
            className="text-left block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
          >
            <h3 className="font-sans text-[13px] sm:text-base font-semibold text-[#0B0B0C] group-hover:text-[#52525B] transition-colors leading-snug line-clamp-2">
              {product.name}
            </h3>
          </button>

          <p className="text-[11px] sm:text-xs text-[#71717A] tabular-nums line-clamp-1">
            925 Sterling Silver <span aria-hidden="true">·</span> {product.specs.weightGrams}
            {product.specs.availableSizes && (
              <span className="hidden sm:inline">
                {' '}
                <span aria-hidden="true">·</span> Sizes 10–22
              </span>
            )}
          </p>
        </div>

        {/* Price + Quick Add Footer */}
        <div className="pt-2 sm:pt-3 border-t border-[#F4F4F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums min-w-0">
            <span className="text-[13px] sm:text-[15px] font-semibold text-[#0B0B0C]">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-[11px] sm:text-xs text-[#A1A1AA] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 min-h-[36px] sm:min-h-[38px] py-1.5 sm:py-2 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              justAdded
                ? 'bg-[#27272A] text-white'
                : 'bg-[#F4F4F5] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
