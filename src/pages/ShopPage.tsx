import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { CategorySlug, PageRoute, Product } from '../types/store';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  selectedCategory: CategorySlug | 'all';
  searchQuery: string;
  wishlistIds: string[];
  onSelectCategory: (category: CategorySlug | 'all') => void;
  onSearchChange: (query: string) => void;
  onNavigate: (route: PageRoute) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function ShopPage({
  selectedCategory,
  searchQuery,
  wishlistIds,
  onSelectCategory,
  onSearchChange,
  onNavigate,
  onToggleWishlist,
  onQuickAdd,
}: ShopPageProps) {
  const { categories, products } = useStorefront();
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeCategoryInfo =
    selectedCategory === 'all'
      ? null
      : categories.find((c) => c.slug === selectedCategory) || null;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        (product.stoneType || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Page Banner */}
      <section className="bg-white text-[#0B0B0C] border-b border-[#E4E4E7]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-12">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A] mb-2">
            925 Sterling Silver Catalog
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
            <div className="space-y-2 max-w-2xl">
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B0B0C]">
                {activeCategoryInfo ? activeCategoryInfo.name : 'All 925 Collections'}
              </h1>
              <p className="text-sm sm:text-base text-[#52525B]">
                {activeCategoryInfo
                  ? activeCategoryInfo.description
                  : 'Explore solid 925 sterling silver rings, necklaces, bracelets, earrings, ear studs, and matched jewelry sets, finished with rhodium polish, lab-grown moissanite, and sparkling American zircon.'}
              </p>
            </div>
            <p className="text-xs text-[#71717A] tabular-nums shrink-0">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="border-b border-[#E4E4E7] bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-4 space-y-3.5 sm:space-y-4">
          {/* Category Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-4 min-h-[38px] py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                selectedCategory === 'all'
                  ? 'bg-[#0B0B0C] text-white border-[#0B0B0C]'
                  : 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7] hover:text-[#0B0B0C] hover:border-[#A1A1AA]'
              }`}
            >
              All Pieces
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-4 min-h-[38px] py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedCategory === cat.slug
                    ? 'bg-[#0B0B0C] text-white border-[#0B0B0C]'
                    : 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7] hover:text-[#0B0B0C] hover:border-[#A1A1AA]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Search Input & Sort Select */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by name, stone, or style..."
                aria-label="Filter products"
                className="w-full pl-10 pr-10 py-2.5 text-base sm:text-sm bg-[#F4F4F5] border border-[#E4E4E7] text-[#0B0B0C] placeholder:text-[#71717A] focus:border-[#0B0B0C] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="w-8 h-8 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0B0B0C] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <label htmlFor="sort-select" className="text-xs text-[#71717A] whitespace-nowrap">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-0 px-3.5 py-2.5 text-xs font-medium bg-[#F4F4F5] border border-[#E4E4E7] text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 lg:py-14">
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] p-8 sm:p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#0B0B0C]">
              No matching 925 pieces found
            </h2>
            <p className="text-sm text-[#71717A] max-w-md mx-auto">
              Try clearing your search filter or switching to another sterling silver category.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
              }}
              className="px-6 min-h-[42px] py-2.5 bg-[#0B0B0C] text-white text-xs font-medium hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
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
