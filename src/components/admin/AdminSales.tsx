import { useState } from 'react';
import { Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import { createAdminSale, deleteAdminSale, updateAdminSale } from '../../services/adminApi';
import type { SaleCampaign } from '../../types/admin';
import type { Product } from '../../types/store';
import { AdminInput, AdminTextarea, ConfirmDialog } from './AdminUi';

interface AdminSalesProps {
  sales: SaleCampaign[];
  products: Product[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminSales({ sales, products, onRefresh, onToast }: AdminSalesProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SaleCampaign | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bannerText, setBannerText] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SaleCampaign | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setBannerText('');
    setDiscountPercent('15');
    setStartDate('');
    setEndDate('');
    setIsActive(true);
    setSelectedIds([]);
    setModalOpen(true);
  };

  const openEdit = (s: SaleCampaign) => {
    setEditing(s);
    setTitle(s.title);
    setDescription(s.description);
    setBannerText(s.bannerText);
    setDiscountPercent(String(s.discountPercent));
    setStartDate(s.startDate ? s.startDate.slice(0, 10) : '');
    setEndDate(s.endDate ? s.endDate.slice(0, 10) : '');
    setIsActive(s.isActive);
    setSelectedIds(s.productIds || []);
    setModalOpen(true);
  };

  const toggleProductId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        bannerText: bannerText.trim(),
        discountPercent: Number(discountPercent) || 0,
        startDate: startDate ? new Date(`${startDate}T00:00:00Z`).toISOString() : null,
        endDate: endDate ? new Date(`${endDate}T23:59:59Z`).toISOString() : null,
        isActive,
        productIds: selectedIds,
      };
      if (editing) {
        await updateAdminSale(editing.id, payload);
        onToast('success', `Updated campaign "${payload.title}".`);
      } else {
        await createAdminSale(payload);
        onToast('success', `Created campaign "${payload.title}".`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save campaign.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (s: SaleCampaign) => {
    try {
      await updateAdminSale(s.id, { isActive: !s.isActive });
      onToast('success', `"${s.title}" is now ${!s.isActive ? 'active' : 'paused'}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to toggle campaign.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminSale(deleteTarget.id);
      onToast('success', `Deleted campaign "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete campaign.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">Promotions</p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">
            Sale &amp; Discounts
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Active campaigns dynamically calculate discounted PKR prices and display announcement banners.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Campaign</span>
        </button>
      </div>

      {sales.length === 0 ? (
        <div className="bg-[#141418] border border-[#27272A] p-12 text-center space-y-2">
          <p className="font-display text-2xl text-white">No sale campaigns yet</p>
          <p className="text-sm text-[#71717A]">
            Launch seasonal sales, Eid offers, or bridal discounts targeting all or selected products.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sales.map((s) => (
            <div
              key={s.id}
              className="bg-[#141418] border border-[#27272A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-display text-xl text-white">{s.title}</h3>
                  <span className="px-2 py-0.5 text-[11px] border border-[#3F3F46] text-white tabular-nums">
                    {s.discountPercent}% OFF
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-wider border ${
                      s.isActive
                        ? 'border-emerald-800 text-emerald-300 bg-emerald-950/30'
                        : 'border-[#3F3F46] text-[#A1A1AA]'
                    }`}
                  >
                    {s.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                {s.bannerText && <p className="text-xs text-[#D4D4D8]">Banner: {s.bannerText}</p>}
                <p className="text-xs text-[#71717A]">
                  {s.productIds.length === 0
                    ? 'Applies to entire catalog'
                    : `Applies to ${s.productIds.length} selected product(s)`}
                  {s.startDate ? ` · From ${s.startDate.slice(0, 10)}` : ''}
                  {s.endDate ? ` · Until ${s.endDate.slice(0, 10)}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(s)}
                  className="px-3.5 py-2 border border-[#3F3F46] text-xs text-white hover:bg-[#1C1C22] cursor-pointer"
                >
                  {s.isActive ? 'Pause' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="p-2 border border-[#2E2E34] text-[#D4D4D8] hover:text-white cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl bg-[#141418] border border-[#2E2E34] text-white shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#27272A]">
              <h2 className="font-display text-2xl font-medium">
                {editing ? 'Edit Sale Campaign' : 'Create Sale Campaign'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <AdminInput
                    label="Campaign Title *"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Eid 925 Sterling Sale"
                  />
                </div>
                <AdminInput
                  label="Discount (%) *"
                  type="number"
                  required
                  min={1}
                  max={90}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                />
              </div>
              <AdminInput
                label="Announcement Banner Text (shown at top of website)"
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                placeholder="Eid Special: Enjoy 15% off all 925 Sterling Silver pieces."
              />
              <AdminTextarea
                label="Internal Description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminInput
                  label="Start Date (optional)"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <AdminInput
                  label="End Date (optional)"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#D4D4D8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-white w-4 h-4"
                />
                <span>Campaign Active</span>
              </label>

              <div className="space-y-2 border-t border-[#222228] pt-4">
                <p className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                  Product Targeting (leave unchecked to apply storewide)
                </p>
                <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 bg-[#0F0F12] border border-[#27272A]">
                  {products.map((p) => (
                    <label
                      key={p.id}
                      className="flex items-center gap-2 text-xs text-[#D4D4D8] py-1 px-1.5 cursor-pointer hover:bg-[#19191F]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleProductId(p.id)}
                        className="accent-white"
                      />
                      <span className="truncate">{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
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
                <span>{editing ? 'Save Campaign' : 'Create Campaign'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Sale Campaign"
        message={`Delete "${deleteTarget?.title}"? Discounted pricing from this campaign will be removed immediately.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
