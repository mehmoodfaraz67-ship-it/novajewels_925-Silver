import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminProduct,
  deleteAdminProduct,
  updateAdminProduct,
} from '../../services/adminApi';
import { formatPrice } from '../../services/commerceService';
import {
  GENDER_OPTIONS,
  MATERIAL_OPTIONS,
  PRODUCT_STATUS_OPTIONS,
  STONE_OPTIONS,
} from '../../types/admin';
import type { CategoryInfo, Product, ProductView } from '../../types/store';
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  ConfirmDialog,
  MediaUploadButton,
} from './AdminUi';

interface AdminProductsProps {
  products: Product[];
  categories: CategoryInfo[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

interface ProductFormState {
  id?: string;
  sku: string;
  name: string;
  category: string;
  genderCollection: string;
  regularPrice: string;
  salePrice: string;
  discountPercent: string;
  stockQuantity: string;
  shortTag: string;
  stoneType: string;
  material: string;
  status: 'active' | 'draft' | 'archived';
  isBestSeller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  inStock: boolean;
  description: string;
  sizeLabel: string;
  sizesText: string;
  craftDetailsText: string;
  image: string;
  imageFit: 'cover' | 'contain';
  views: ProductView[];
  purity: string;
  plating: string;
  weightGrams: string;
  gemstone: string;
  dimensions: string;
  hallmark: string;
  careNote: string;
}

const PAGE_SIZE = 10;

function emptyForm(defaultCategory = 'rings'): ProductFormState {
  return {
    sku: '',
    name: '',
    category: defaultCategory,
    genderCollection: 'Women',
    regularPrice: '',
    salePrice: '',
    discountPercent: '0',
    stockQuantity: '10',
    shortTag: '',
    stoneType: 'American Zircon',
    material: '925 Sterling Silver Hallmarked',
    status: 'active',
    isBestSeller: false,
    isNewArrival: true,
    isFeatured: false,
    inStock: true,
    description: '',
    sizeLabel: 'Ring Size',
    sizesText: '12, 14, 16, 18',
    craftDetailsText: 'Solid 925 sterling silver\nAnti-tarnish rhodium finish\nGift box included',
    image: '',
    imageFit: 'cover',
    views: [],
    purity: '925 Sterling Silver (92.5% Pure)',
    plating: 'Anti-Tarnish White Rhodium Finish',
    weightGrams: 'Approx. 4.2 g',
    gemstone: 'American Zircon',
    dimensions: 'Standard Atelier Proportions',
    hallmark: 'Stamped 925',
    careNote: 'Wipe with microfiber silver cloth after wear and store dry.',
  };
}

function productToForm(p: Product): ProductFormState {
  const reg = p.regularPrice ?? p.compareAtPrice ?? p.price;
  const sale = p.salePrice ?? (p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null);
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: String(p.category),
    genderCollection: p.genderCollection || 'Women',
    regularPrice: String(reg),
    salePrice: sale ? String(sale) : '',
    discountPercent: String(p.discountPercent ?? 0),
    stockQuantity: String(p.stockQuantity ?? (p.inStock ? 10 : 0)),
    shortTag: p.shortTag || '',
    stoneType: p.stoneType || 'American Zircon',
    material: p.material || '925 Sterling Silver Hallmarked',
    status: p.status || 'active',
    isBestSeller: Boolean(p.isBestSeller),
    isNewArrival: Boolean(p.isNewArrival),
    isFeatured: Boolean(p.isFeatured),
    inStock: Boolean(p.inStock),
    description: p.description,
    sizeLabel: p.sizeLabel || 'Standard',
    sizesText: (p.sizes || []).join(', '),
    craftDetailsText: (p.craftDetails || []).join('\n'),
    image: p.image,
    imageFit: p.imageFit || 'cover',
    views: Array.isArray(p.views) ? p.views : [],
    purity: p.specs?.purity || '925 Sterling Silver (92.5% Pure)',
    plating: p.specs?.plating || 'Anti-Tarnish White Rhodium Finish',
    weightGrams: p.specs?.weightGrams || '',
    gemstone: p.specs?.gemstone || '',
    dimensions: p.specs?.dimensions || '',
    hallmark: p.specs?.hallmark || 'Stamped 925',
    careNote: p.specs?.careNote || '',
  };
}

export function AdminProducts({
  products,
  categories,
  onRefresh,
  onToast,
}: AdminProductsProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'out-of-stock'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'archived'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'price-asc' | 'price-desc' | 'stock'>('default');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(() => emptyForm(categories[0]?.slug || 'rings'));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (stockFilter === 'in-stock' && !p.inStock) return false;
      if (stockFilter === 'out-of-stock' && p.inStock) return false;
      if (statusFilter !== 'all' && (p.status || 'active') !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.stoneType || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'stock') return [...list].sort((a, b) => (a.stockQuantity ?? 0) - (b.stockQuantity ?? 0));
    return list;
  }, [products, search, categoryFilter, stockFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(String(categories[0]?.slug || 'rings')));
    setNewImageUrl('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm(productToForm(p));
    setNewImageUrl('');
    setModalOpen(true);
  };

  const handleRegularPriceChange = (val: string) => {
    const reg = Number(val);
    const sale = Number(form.salePrice);
    let nextDisc = form.discountPercent;
    if (reg > 0 && sale > 0 && sale < reg) {
      nextDisc = String(Math.round(((reg - sale) / reg) * 100));
    }
    setForm((prev) => ({ ...prev, regularPrice: val, discountPercent: nextDisc }));
  };

  const handleSalePriceChange = (val: string) => {
    const reg = Number(form.regularPrice);
    const sale = Number(val);
    let nextDisc = '0';
    if (reg > 0 && sale > 0 && sale < reg) {
      nextDisc = String(Math.round(((reg - sale) / reg) * 100));
    }
    setForm((prev) => ({ ...prev, salePrice: val, discountPercent: nextDisc }));
  };

  const handleDiscountChange = (val: string) => {
    const reg = Number(form.regularPrice);
    const disc = Number(val);
    let nextSale = form.salePrice;
    if (reg > 0 && disc > 0 && disc <= 95) {
      nextSale = String(Math.round(reg * (1 - disc / 100)));
    } else if (disc === 0) {
      nextSale = '';
    }
    setForm((prev) => ({ ...prev, discountPercent: val, salePrice: nextSale }));
  };

  const addViewImage = (url: string, label?: string) => {
    const clean = url.trim();
    if (!clean) return;
    setForm((prev) => {
      const nextViews = [
        ...prev.views,
        {
          id: `v-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: label || `View ${prev.views.length + 1}`,
          image: clean,
          objectFit: prev.imageFit,
        },
      ];
      return {
        ...prev,
        image: prev.image || clean,
        views: nextViews,
      };
    });
  };

  const moveView = (idx: number, dir: -1 | 1) => {
    setForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.views.length) return prev;
      const copy = [...prev.views];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, views: copy, image: copy[0]?.image || prev.image };
    });
  };

  const removeView = (idx: number) => {
    setForm((prev) => {
      const next = prev.views.filter((_, i) => i !== idx);
      const primaryRemoved = prev.views[idx]?.image === prev.image;
      return {
        ...prev,
        views: next,
        image: primaryRemoved ? next[0]?.image || '' : prev.image,
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || !form.image.trim()) {
      onToast('error', 'Product name, SKU, and a primary image are required.');
      return;
    }
    const regularPrice = Number(form.regularPrice);
    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      onToast('error', 'Please enter a valid regular price in PKR.');
      return;
    }

    const salePriceNum = form.salePrice.trim() ? Number(form.salePrice) : null;
    if (salePriceNum !== null && (salePriceNum <= 0 || salePriceNum >= regularPrice)) {
      onToast('error', 'Sale price must be greater than 0 and less than regular price.');
      return;
    }

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category,
      genderCollection: form.genderCollection,
      regularPrice,
      salePrice: salePriceNum,
      discountPercent: Number(form.discountPercent) || 0,
      stockQuantity: Math.max(0, Math.floor(Number(form.stockQuantity) || 0)),
      shortTag: form.shortTag.trim(),
      stoneType: form.stoneType,
      material: form.material,
      status: form.status,
      isBestSeller: form.isBestSeller,
      isNewArrival: form.isNewArrival,
      isFeatured: form.isFeatured,
      inStock: form.inStock,
      description: form.description.trim(),
      sizeLabel: form.sizeLabel.trim() || 'Standard',
      sizes: form.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      craftDetails: form.craftDetailsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image.trim(),
      imageFit: form.imageFit,
      views:
        form.views.length > 0
          ? form.views
          : [{ id: 'primary', label: 'Studio View', image: form.image.trim(), objectFit: form.imageFit }],
      specs: {
        purity: form.purity,
        plating: form.plating,
        weightGrams: form.weightGrams,
        gemstone: form.gemstone || form.stoneType,
        dimensions: form.dimensions,
        hallmark: form.hallmark,
        careNote: form.careNote,
      },
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
        onToast('success', `Updated "${payload.name}"`);
      } else {
        await createAdminProduct(payload);
        onToast('success', `Added "${payload.name}"`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminProduct(deleteTarget.id);
      onToast('success', `Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleFeatured = async (p: Product) => {
    try {
      await updateAdminProduct(p.id, { isFeatured: !p.isFeatured });
      onToast('success', `${!p.isFeatured ? 'Added to' : 'Removed from'} featured products.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update product.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">Catalog CRUD</p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">Product Management</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            {products.length} total pieces in PostgreSQL. Edits sync live to the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-3 bg-[#141418] border border-[#27272A] p-4">
        <div className="xl:col-span-4 relative">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, SKU, category, stone..."
            className="w-full pl-10 pr-3 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white placeholder:text-[#71717A] focus:border-[#E4E4E7] focus:outline-none"
          />
        </div>
        <div className="xl:col-span-2">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white focus:border-[#E4E4E7] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.shortName}
              </option>
            ))}
          </select>
        </div>
        <div className="xl:col-span-2">
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value as 'all' | 'in-stock' | 'out-of-stock');
              setPage(1);
            }}
            className="w-full px-3 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white focus:border-[#E4E4E7] focus:outline-none"
          >
            <option value="all">All Stock</option>
            <option value="in-stock">In Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
        <div className="xl:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'active' | 'draft' | 'archived');
              setPage(1);
            }}
            className="w-full px-3 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white focus:border-[#E4E4E7] focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="xl:col-span-2">
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'default' | 'name' | 'price-asc' | 'price-desc' | 'stock')
            }
            className="w-full px-3 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white focus:border-[#E4E4E7] focus:outline-none"
          >
            <option value="default">Sort: Display Order</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock">Stock: Low to High</option>
          </select>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="bg-[#141418] border border-[#27272A] overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[820px]">
          <thead className="bg-[#0F0F12] border-b border-[#27272A] text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA]">
            <tr>
              <th className="py-3.5 px-4 font-medium">Product</th>
              <th className="py-3.5 px-4 font-medium">SKU</th>
              <th className="py-3.5 px-4 font-medium">Category</th>
              <th className="py-3.5 px-4 font-medium">Price (PKR)</th>
              <th className="py-3.5 px-4 font-medium">Stock</th>
              <th className="py-3.5 px-4 font-medium">Status</th>
              <th className="py-3.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#222228]">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 px-4 text-center text-[#71717A]">
                  No products match the current filters.
                </td>
              </tr>
            ) : (
              paged.map((p) => (
                <tr key={p.id} className="hover:bg-[#19191F] transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-10 object-cover bg-[#0B0B0C] border border-[#2E2E34] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-white truncate max-w-[240px]">{p.name}</p>
                        <p className="text-xs text-[#71717A] truncate">
                          {p.stoneType || p.specs?.gemstone} · {p.genderCollection || 'Women'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#D4D4D8] tabular-nums whitespace-nowrap">{p.sku}</td>
                  <td className="py-3.5 px-4 text-[#D4D4D8] whitespace-nowrap">{p.categoryLabel}</td>
                  <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                    <span className="text-white font-medium">{formatPrice(p.salePrice ?? p.price)}</span>
                    {p.salePrice && p.regularPrice && p.salePrice < p.regularPrice && (
                      <span className="block text-xs text-[#71717A] line-through">
                        {formatPrice(p.regularPrice)}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        p.inStock ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {p.inStock ? `${p.stockQuantity ?? 1} in stock` : 'Out of stock'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider border ${
                        p.status === 'draft'
                          ? 'border-amber-700/60 text-amber-300 bg-amber-950/30'
                          : p.status === 'archived'
                          ? 'border-[#3F3F46] text-[#A1A1AA] bg-[#1F1F24]'
                          : 'border-emerald-800/70 text-emerald-300 bg-emerald-950/30'
                      }`}
                    >
                      {p.status || 'active'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(p)}
                        title={p.isFeatured ? 'Remove from featured' : 'Mark as featured'}
                        className={`p-2 border transition-colors cursor-pointer ${
                          p.isFeatured
                            ? 'border-amber-500/60 text-amber-300 bg-amber-950/20'
                            : 'border-[#2E2E34] text-[#71717A] hover:text-white'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" fill={p.isFeatured ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        title="Edit product"
                        className="p-2 border border-[#2E2E34] text-[#D4D4D8] hover:text-white hover:border-[#E4E4E7] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        title="Delete product"
                        className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-red-400 hover:border-red-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
          <span className="tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 border border-[#2E2E34] hover:border-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="tabular-nums px-2">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-2 border border-[#2E2E34] hover:border-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-[2px] flex items-start justify-center overflow-y-auto p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Product' : 'Add Product'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl bg-[#141418] border border-[#2E2E34] text-white shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#27272A]">
              <h2 className="font-display text-2xl font-medium">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <AdminInput
                    label="Product Name *"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Royal Solitaire 925 Ring"
                  />
                </div>
                <AdminInput
                  label="SKU *"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="NJ-RG-201"
                />
                <AdminSelect
                  label="Category *"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.shortName} ({c.name})
                    </option>
                  ))}
                </AdminSelect>
                <AdminSelect
                  label="Gender Collection"
                  value={form.genderCollection}
                  onChange={(e) => setForm({ ...form, genderCollection: e.target.value })}
                >
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </AdminSelect>
                <AdminSelect
                  label="Status"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'active' | 'draft' | 'archived' })
                  }
                >
                  {PRODUCT_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.toUpperCase()}
                    </option>
                  ))}
                </AdminSelect>
              </div>

              {/* Pricing & Stock */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-[#222228] pt-5">
                <AdminInput
                  label="Regular Price (PKR) *"
                  type="number"
                  required
                  min={1}
                  value={form.regularPrice}
                  onChange={(e) => handleRegularPriceChange(e.target.value)}
                  placeholder="14500"
                />
                <AdminInput
                  label="Sale Price (PKR)"
                  type="number"
                  min={0}
                  value={form.salePrice}
                  onChange={(e) => handleSalePriceChange(e.target.value)}
                  placeholder="Optional"
                />
                <AdminInput
                  label="Discount (%)"
                  type="number"
                  min={0}
                  max={95}
                  value={form.discountPercent}
                  onChange={(e) => handleDiscountChange(e.target.value)}
                />
                <AdminInput
                  label="Stock Quantity"
                  type="number"
                  min={0}
                  value={form.stockQuantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      stockQuantity: e.target.value,
                      inStock: Number(e.target.value) > 0,
                    })
                  }
                />
              </div>

              {/* Material & Stone */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <AdminSelect
                  label="Material"
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                >
                  {MATERIAL_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </AdminSelect>
                <AdminSelect
                  label="Stone Type"
                  value={form.stoneType}
                  onChange={(e) => setForm({ ...form, stoneType: e.target.value, gemstone: e.target.value })}
                >
                  {STONE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </AdminSelect>
                <AdminInput
                  label="Short Badge Tag"
                  value={form.shortTag}
                  onChange={(e) => setForm({ ...form, shortTag: e.target.value })}
                  placeholder="e.g. Best Seller / Limited"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-x-6 gap-y-3 bg-[#0F0F12] border border-[#27272A] px-4 py-3 text-sm">
                {[
                  { key: 'inStock', label: 'Available in Stock' },
                  { key: 'isFeatured', label: 'Featured Product' },
                  { key: 'isBestSeller', label: 'Best Seller' },
                  { key: 'isNewArrival', label: 'New Arrival' },
                ].map((flag) => (
                  <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer text-[#D4D4D8]">
                    <input
                      type="checkbox"
                      checked={Boolean(form[flag.key as keyof ProductFormState])}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, [flag.key]: e.target.checked }))
                      }
                      className="accent-white w-4 h-4"
                    />
                    <span>{flag.label}</span>
                  </label>
                ))}
              </div>

              {/* Description & Sizes */}
              <AdminTextarea
                label="Product Description *"
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminInput
                  label="Size Label"
                  value={form.sizeLabel}
                  onChange={(e) => setForm({ ...form, sizeLabel: e.target.value })}
                  placeholder="Ring Size / Chain Length"
                />
                <AdminInput
                  label="Sizes (comma-separated)"
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                  placeholder="12, 14, 16, 18"
                />
              </div>

              {/* Multi-Image Manager */}
              <div className="space-y-3 border-t border-[#222228] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#A1A1AA]">
                      Product Images &amp; Gallery *
                    </p>
                    <p className="text-xs text-[#71717A]">
                      Upload JPG, PNG, or WebP (stored in PostgreSQL) or paste an image URL.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AdminSelect
                      value={form.imageFit}
                      onChange={(e) =>
                        setForm({ ...form, imageFit: e.target.value as 'cover' | 'contain' })
                      }
                      className="py-2 text-xs"
                    >
                      <option value="cover">Fit: Cover</option>
                      <option value="contain">Fit: Contain</option>
                    </AdminSelect>
                    <MediaUploadButton
                      label="Upload Photo"
                      onUploaded={(asset) => {
                        addViewImage(asset.url, asset.filename);
                        onToast('success', 'Image uploaded to gallery.');
                      }}
                      onError={(msg) => onToast('error', msg)}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL (https://... or /assets/...)"
                    className="flex-1 px-3.5 py-2 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white placeholder:text-[#71717A] focus:border-[#E4E4E7] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newImageUrl.trim()) {
                        addViewImage(newImageUrl.trim());
                        setNewImageUrl('');
                      }
                    }}
                    className="px-4 py-2 border border-[#3F3F46] text-xs font-medium text-white hover:bg-[#1C1C22] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {form.views.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {form.views.map((view, idx) => {
                      const isPrimary = view.image === form.image;
                      return (
                        <div
                          key={view.id}
                          className={`bg-[#0F0F12] border p-2 space-y-2 ${
                            isPrimary ? 'border-white' : 'border-[#2E2E34]'
                          }`}
                        >
                          <img
                            src={view.image}
                            alt={view.label}
                            className="w-full aspect-[4/3] object-cover bg-[#0B0B0C]"
                          />
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <button
                              type="button"
                              onClick={() => setForm({ ...form, image: view.image })}
                              className={`px-1.5 py-0.5 border cursor-pointer ${
                                isPrimary
                                  ? 'bg-white text-[#0B0B0C] border-white font-semibold'
                                  : 'border-[#3F3F46] text-[#A1A1AA] hover:text-white'
                              }`}
                            >
                              {isPrimary ? 'Primary' : 'Set Primary'}
                            </button>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveView(idx, -1)}
                                className="p-0.5 text-[#A1A1AA] hover:text-white cursor-pointer"
                                title="Move left"
                              >
                                <ArrowUp className="w-3 h-3 -rotate-90" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveView(idx, 1)}
                                className="p-0.5 text-[#A1A1AA] hover:text-white cursor-pointer"
                                title="Move right"
                              >
                                <ArrowDown className="w-3 h-3 -rotate-90" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeView(idx)}
                                className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
                                title="Remove image"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Silver Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-[#222228] pt-5">
                <AdminInput
                  label="Purity Spec"
                  value={form.purity}
                  onChange={(e) => setForm({ ...form, purity: e.target.value })}
                />
                <AdminInput
                  label="Plating Spec"
                  value={form.plating}
                  onChange={(e) => setForm({ ...form, plating: e.target.value })}
                />
                <AdminInput
                  label="Weight"
                  value={form.weightGrams}
                  onChange={(e) => setForm({ ...form, weightGrams: e.target.value })}
                />
                <AdminInput
                  label="Gemstone Detail"
                  value={form.gemstone}
                  onChange={(e) => setForm({ ...form, gemstone: e.target.value })}
                />
                <AdminInput
                  label="Dimensions"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                />
                <AdminInput
                  label="Hallmark"
                  value={form.hallmark}
                  onChange={(e) => setForm({ ...form, hallmark: e.target.value })}
                />
              </div>

              <AdminTextarea
                label="Craft Details (one bullet per line)"
                rows={3}
                value={form.craftDetailsText}
                onChange={(e) => setForm({ ...form, craftDetailsText: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#27272A] bg-[#0F0F12]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 border border-[#3F3F46] text-xs font-medium uppercase tracking-wider text-[#D4D4D8] hover:bg-[#1C1C22] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{editingId ? 'Save Changes' : 'Create Product'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" (${deleteTarget?.sku})? This will immediately remove it from your live storefront.`}
        confirmLabel="Delete Product"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
