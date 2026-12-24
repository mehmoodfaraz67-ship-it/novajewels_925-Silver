import { Heart } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { PageRoute, Product } from '../types/store';
import { ProductCard } from '../components/ProductCard';

interface WishlistPageProps {
  wishlistIds: string[];
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function WishlistPage({
  wishlistIds,
  onNavigate,
  onToggleWishlist,
  onQuickAdd,
}: WishlistPageProps) {
  const { products } = useStorefront();
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-white text-[#0B0B0C] border-b border-[#E4E4E7]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-12">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A] mb-2">
            Personal Curation
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B0B0C]">
              Saved Wishlist
            </h1>
            <p className="text-xs text-[#71717A] tabular-nums">
              {savedProducts.length} {savedProducts.length === 1 ? 'piece saved' : 'pieces saved'}
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] p-8 sm:p-12 text-center space-y-4">
            <Heart className="w-9 h-9 text-[#A1A1AA] mx-auto" strokeWidth={1.25} />
            <h2 className="font-display text-2xl font-medium text-[#0B0B0C]">
              Your wishlist is empty
            </h2>
            <p className="text-sm text-[#71717A] max-w-md mx-auto">
              Select the heart icon on any 925 sterling silver ring, necklace, bracelet, or set to
              keep your favorites close.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop', category: 'all' })}
              className="px-6 min-h-[44px] py-3 bg-[#0B0B0C] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Explore Collections
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={true}
                onSelectProduct={(id) => onNavigate({ page: 'product', productId: id })}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
