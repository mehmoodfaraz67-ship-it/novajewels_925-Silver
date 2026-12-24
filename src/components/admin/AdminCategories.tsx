import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminCategory,
  deleteAdminCategory,
  updateAdminCategory,
} from '../../services/adminApi';
import type { CategoryInfo, Product } from '../../types/store';
import {
  AdminInput,
  AdminTextarea,
  ConfirmDialog,
  MediaUploadButton,
} from './AdminUi';

interface AdminCategoriesProps {
  categories: CategoryInfo[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminCategories({
  categories,
  products,
  onRefresh,
  onToast,
}: AdminCategoriesProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryInfo | null>(null);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CategoryInfo | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setShortName('');
    setSlug('');
    setSubtitle('');
    setDescription('');
    setImage('');
    setIsVisible(true);
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryInfo) => {
    setEditing(cat);
    setName(cat.name);
    setShortName(cat.shortName);
    setSlug(String(cat.slug));
    setSubtitle(cat.subtitle);
    setDescription(cat.description);
    setImage(cat.image);
    setIsVisible(cat.isVisible !== false);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !image.trim()) {
      onToast('error', 'Category name and image are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        shortName: shortName.trim() || name.trim(),
        slug: slug.trim() || undefined,
        subtitle: subtitle.trim(),
        description: description.trim(),
        image: image.trim(),
        isVisible,
      };
      if (editing?.id) {
        await updateAdminCategory(editing.id, payload);
        onToast('success', `Updated category "${payload.name}"`);
      } else {
        await createAdminCategory(payload);
        onToast('success', `Created category "${payload.name}"`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (cat: CategoryInfo) => {
    if (!cat.id) return;
    try {
      await updateAdminCategory(cat.id, { isVisible: cat.isVisible === false });
      onToast('success', `"${cat.shortName}" is now ${cat.isVisible === false ? 'visible' : 'hidden'}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update visibility.');
    }
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const current = categories[index];
    const swapWith = categories[targetIdx];
    if (!current.id || !swapWith.id) return;
    try {
      await Promise.all([
        updateAdminCategory(current.id, { sortOrder: swapWith.sortOrder ?? targetIdx }),
        updateAdminCategory(swapWith.id, { sortOrder: current.sortOrder ?? index }),
      ]);
      onToast('success', 'Category display order updated.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to reorder categories.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await deleteAdminCategory(deleteTarget.id);
      onToast('success', `Deleted category "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">Taxonomy</p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">
            Category Management
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Control category names, images, storefront visibility, and display order.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {categories.map((cat, idx) => {
          const itemCount = products.filter((p) => p.category === cat.slug).length;
          return (
            <div
              key={cat.slug}
              className="bg-[#141418] border border-[#27272A] flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] bg-[#0B0B0C] border-b border-[#27272A]">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                {cat.isVisible === false && (
                  <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                    <span className="px-3 py-1 bg-[#141418] border border-[#3F3F46] text-xs uppercase tracking-wider text-[#E4E4E7]">
                      Hidden on Storefront
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl text-white">{cat.name}</h3>
                    <span className="text-xs text-[#71717A] tabular-nums">{itemCount} items</span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">{cat.subtitle}</p>
                  <p className="text-[11px] text-[#71717A] uppercase tracking-wider pt-1">
                    slug: {cat.slug}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#222228]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorder(idx, -1)}
                      title="Move up"
                      className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === categories.length - 1}
                      onClick={() => handleReorder(idx, 1)}
                      title="Move down"
                      className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(cat)}
                      title={cat.isVisible === false ? 'Show category' : 'Hide category'}
                      className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white cursor-pointer"
                    >
                      {cat.isVisible === false ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="p-2 border border-[#2E2E34] text-[#D4D4D8] hover:text-white hover:border-white cursor-pointer"
                      title="Edit category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-red-400 hover:border-red-800 cursor-pointer"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl bg-[#141418] border border-[#2E2E34] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#27272A]">
              <h2 className="font-display text-2xl font-medium">
                {editing ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminInput
                  label="Display Name *"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="925 Sterling Silver Rings"
                />
                <AdminInput
                  label="Short Label *"
                  required
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder="Rings"
                />
              </div>
              <AdminInput
                label="Slug (URL identifier)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated from name"
              />
              <AdminInput
                label="Subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Solitaires, Halo & Men's Rings"
              />
              <AdminTextarea
                label="Description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Category Image *
                  </label>
                  <MediaUploadButton
                    label="Upload Image"
                    onUploaded={(asset) => {
                      setImage(asset.url);
                      onToast('success', 'Category image uploaded.');
                    }}
                    onError={(msg) => onToast('error', msg)}
                  />
                </div>
                <AdminInput
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/assets/... or https://..."
                />
                {image && (
                  <img
                    src={image}
                    alt="Preview"
                    className="w-full h-32 object-cover border border-[#2E2E34] bg-[#0B0B0C]"
                  />
                )}
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#D4D4D8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                  className="accent-white w-4 h-4"
                />
                <span>Visible on public storefront</span>
              </label>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#27272A] bg-[#0F0F12]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-[#3F3F46] text-xs uppercase tracking-wider text-[#D4D4D8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{editing ? 'Save Category' : 'Create Category'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories with existing products cannot be deleted until those products are reassigned.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
