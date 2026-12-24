import { useState } from 'react';
import { Award, Sparkles, Star } from 'lucide-react';
import { updateAdminProduct } from '../../services/adminApi';
import { formatPrice } from '../../services/commerceService';
import type { CategoryInfo, Product } from '../../types/store';

interface AdminCollectionsProps {
  mode: 'collections' | 'featured';
  products: Product[];
  categories: CategoryInfo[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminCollections({
  mode,
  products,
  categories,
  onRefresh,
  onToast,
}: AdminCollectionsProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState('all');

  const visibleProducts = products.filter((p) => {
    if (filterCat !== 'all' && p.category !== filterCat) return false;
    return true;
  });

  const toggleFlag = async (
    product: Product,
    field: 'isFeatured' | 'isBestSeller' | 'isNewArrival'
  ) => {
    setBusyId(`${product.id}:${field}`);
    try {
      await updateAdminProduct(product.id, { [field]: !product[field] });
      onToast('success', `Updated "${product.name}".`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
            {mode === 'featured' ? 'Merchandising' : 'Curated Lineup'}
          </p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">
            {mode === 'featured' ? 'Featured Products & Highlights' : 'Collections Manager'}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Control which 925 pieces appear in Best Sellers, New Arrivals, and Featured homepage sliders.
          </p>
        </div>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3.5 py-2.5 bg-[#141418] border border-[#2E2E34] text-sm text-white focus:border-white focus:outline-none"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.shortName} ({products.filter((p) => p.category === c.slug).length})
            </option>
          ))}
        </select>
      </div>

      {mode === 'collections' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Featured',
              count: products.filter((p) => p.isFeatured).length,
              icon: Star,
            },
            {
              label: 'Best Sellers',
              count: products.filter((p) => p.isBestSeller).length,
              icon: Award,
            },
            {
              label: 'New Arrivals',
              count: products.filter((p) => p.isNewArrival).length,
              icon: Sparkles,
            },
            {
              label: 'Active Categories',
              count: categories.filter((c) => c.isVisible !== false).length,
              icon: Star,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-[#141418] border border-[#27272A] p-5 space-y-2">
                <div className="flex items-center justify-between text-[#A1A1AA] text-xs uppercase tracking-wider">
                  <span>{stat.label}</span>
                  <Icon className="w-4 h-4 text-[#71717A]" />
                </div>
                <p className="font-display text-3xl text-white tabular-nums">{stat.count}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-[#141418] border border-[#27272A] divide-y divide-[#222228]">
        {visibleProducts.map((p) => (
          <div
            key={p.id}
            className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#19191F] transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={p.image}
                alt={p.name}
                className="w-14 h-11 object-cover bg-[#0B0B0C] border border-[#2E2E34] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{p.name}</p>
                <p className="text-xs text-[#71717A]">
                  {p.sku} · {p.categoryLabel} · {formatPrice(p.price)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busyId === `${p.id}:isFeatured`}
                onClick={() => toggleFlag(p, 'isFeatured')}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  p.isFeatured
                    ? 'bg-white text-[#0B0B0C] border-white'
                    : 'bg-[#0F0F12] text-[#A1A1AA] border-[#2E2E34] hover:text-white'
                }`}
              >
                Featured
              </button>
              <button
                type="button"
                disabled={busyId === `${p.id}:isBestSeller`}
                onClick={() => toggleFlag(p, 'isBestSeller')}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  p.isBestSeller
                    ? 'bg-white text-[#0B0B0C] border-white'
                    : 'bg-[#0F0F12] text-[#A1A1AA] border-[#2E2E34] hover:text-white'
                }`}
              >
                Best Seller
              </button>
              <button
                type="button"
                disabled={busyId === `${p.id}:isNewArrival`}
                onClick={() => toggleFlag(p, 'isNewArrival')}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  p.isNewArrival
                    ? 'bg-white text-[#0B0B0C] border-white'
                    : 'bg-[#0F0F12] text-[#A1A1AA] border-[#2E2E34] hover:text-white'
                }`}
              >
                New Arrival
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
