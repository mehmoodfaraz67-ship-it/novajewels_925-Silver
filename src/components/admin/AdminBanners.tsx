import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { updateAdminSetting } from '../../services/adminApi';
import type { HomepageSettings } from '../../types/admin';
import { AdminInput, AdminSelect, AdminTextarea, MediaUploadButton } from './AdminUi';

interface AdminBannersProps {
  settings: HomepageSettings;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminBanners({ settings, onRefresh, onToast }: AdminBannersProps) {
  const [draft, setDraft] = useState<HomepageSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSetting('homepage', draft);
      onToast('success', 'Homepage banners and layout saved.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save homepage settings.');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...draft.sections].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const [item] = sorted.splice(idx, 1);
    sorted.splice(target, 0, item);
    setDraft({
      ...draft,
      sections: sorted.map((s, i) => ({ ...s, order: i })),
    });
  };

  const toggleSection = (id: string) => {
    setDraft({
      ...draft,
      sections: draft.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    });
  };

  const addSlide = () => {
    setDraft({
      ...draft,
      slides: [
        ...draft.slides,
        {
          id: `slide-${Date.now()}`,
          image: '',
          alt: 'NovaJewels 925 Sterling Silver',
          label: 'New Banner Slide',
          category: 'all',
        },
      ],
    });
  };

  const orderedSections = [...(draft.sections || [])].sort((a, b) => a.order - b.order);

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">Homepage</p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">
            Banner &amp; Homepage Management
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Manage hero video/image, promotional announcement bar, headings, and section display order.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Homepage</span>
        </button>
      </div>

      {/* Hero Media & Mode */}
      <section className="bg-[#141418] border border-[#27272A] p-6 space-y-5">
        <h2 className="font-display text-xl text-white">Hero Showcase</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <AdminSelect
            label="Hero Media Mode"
            value={draft.heroMode}
            onChange={(e) => setDraft({ ...draft, heroMode: e.target.value as 'video' | 'image' })}
          >
            <option value="video">Looping Video Background</option>
            <option value="image">Static Full-Bleed Image</option>
          </AdminSelect>
          <AdminInput
            label="Hero Heading"
            value={draft.heroHeading}
            onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
          />
          <AdminInput
            label="Hero Subheading"
            value={draft.heroSubheading}
            onChange={(e) => setDraft({ ...draft, heroSubheading: e.target.value })}
          />
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-[#D4D4D8] cursor-pointer">
          <input
            type="checkbox"
            checked={draft.heroShowTextOverlay}
            onChange={(e) => setDraft({ ...draft, heroShowTextOverlay: e.target.checked })}
            className="accent-white w-4 h-4"
          />
          <span>Show visible heading &amp; subheading text overlay on top of hero media</span>
        </label>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                Hero Video URL (MP4 / WebM)
              </label>
              <MediaUploadButton
                accept="video/mp4,video/webm"
                label="Upload Video"
                onUploaded={(asset) => {
                  setDraft((prev) => ({ ...prev, heroVideoUrl: asset.url, heroMode: 'video' }));
                  onToast('success', 'Hero video uploaded.');
                }}
                onError={(msg) => onToast('error', msg)}
              />
            </div>
            <AdminInput
              value={draft.heroVideoUrl}
              onChange={(e) => setDraft({ ...draft, heroVideoUrl: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                Hero Image / Poster URL
              </label>
              <MediaUploadButton
                label="Upload Image"
                onUploaded={(asset) => {
                  setDraft((prev) => ({
                    ...prev,
                    heroImageUrl: asset.url,
                    heroPosterUrl: asset.url,
                  }));
                  onToast('success', 'Hero image uploaded.');
                }}
                onError={(msg) => onToast('error', msg)}
              />
            </div>
            <AdminInput
              value={draft.heroImageUrl}
              onChange={(e) =>
                setDraft({ ...draft, heroImageUrl: e.target.value, heroPosterUrl: e.target.value })
              }
            />
          </div>
        </div>
      </section>

      {/* Promotional Announcement Bar */}
      <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl text-white">Promotional Announcement Bar</h2>
          <label className="inline-flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.promoBannerEnabled}
              onChange={(e) => setDraft({ ...draft, promoBannerEnabled: e.target.checked })}
              className="accent-white w-4 h-4"
            />
            <span>Enable Top Banner</span>
          </label>
        </div>
        <AdminInput
          label="Announcement Text"
          value={draft.promoBannerText}
          onChange={(e) => setDraft({ ...draft, promoBannerText: e.target.value })}
          placeholder="e.g. Complimentary insured delivery on orders above PKR 25,000 across Pakistan."
        />
      </section>

      {/* Homepage Section Headings */}
      <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
        <h2 className="font-display text-xl text-white">Section Headings &amp; Standards Copy</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            label="Collections Eyebrow"
            value={draft.collectionsEyebrow}
            onChange={(e) => setDraft({ ...draft, collectionsEyebrow: e.target.value })}
          />
          <AdminInput
            label="Collections Heading"
            value={draft.collectionsHeading}
            onChange={(e) => setDraft({ ...draft, collectionsHeading: e.target.value })}
          />
          <AdminInput
            label="Showcase Eyebrow"
            value={draft.showcaseEyebrow}
            onChange={(e) => setDraft({ ...draft, showcaseEyebrow: e.target.value })}
          />
          <AdminInput
            label="Best Sellers Heading"
            value={draft.showcaseBestSellersHeading}
            onChange={(e) => setDraft({ ...draft, showcaseBestSellersHeading: e.target.value })}
          />
          <AdminInput
            label="New Arrivals Heading"
            value={draft.showcaseNewArrivalsHeading}
            onChange={(e) => setDraft({ ...draft, showcaseNewArrivalsHeading: e.target.value })}
          />
          <AdminInput
            label="Standards Eyebrow"
            value={draft.standardsEyebrow}
            onChange={(e) => setDraft({ ...draft, standardsEyebrow: e.target.value })}
          />
        </div>
        <AdminInput
          label="Why Choose Heading"
          value={draft.standardsHeading}
          onChange={(e) => setDraft({ ...draft, standardsHeading: e.target.value })}
        />
        <AdminTextarea
          label="Why Choose Description"
          rows={3}
          value={draft.standardsDescription}
          onChange={(e) => setDraft({ ...draft, standardsDescription: e.target.value })}
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
              Atelier / Standards Image
            </label>
            <MediaUploadButton
              label="Upload Image"
              onUploaded={(asset) => {
                setDraft((prev) => ({ ...prev, standardsImageUrl: asset.url }));
                onToast('success', 'Standards image uploaded.');
              }}
              onError={(msg) => onToast('error', msg)}
            />
          </div>
          <AdminInput
            value={draft.standardsImageUrl}
            onChange={(e) => setDraft({ ...draft, standardsImageUrl: e.target.value })}
          />
        </div>
      </section>

      {/* Section Visibility & Display Order */}
      <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
        <h2 className="font-display text-xl text-white">Section Display Order &amp; Visibility</h2>
        <div className="divide-y divide-[#222228] border border-[#27272A]">
          {orderedSections.map((sec, idx) => (
            <div
              key={sec.id}
              className="flex items-center justify-between px-4 py-3 bg-[#0F0F12]"
            >
              <div>
                <p className="text-sm font-medium text-white">{sec.label}</p>
                <p className="text-xs text-[#71717A]">
                  {sec.visible ? 'Visible on homepage' : 'Hidden'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === orderedSections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className="p-2 border border-[#2E2E34] text-[#A1A1AA] hover:text-white cursor-pointer"
                >
                  {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Carousel Slides */}
      <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-white">Banner Slides Archive</h2>
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#3F3F46] text-xs font-medium text-white hover:bg-[#1C1C22] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {draft.slides.map((slide, idx) => (
            <div key={slide.id} className="bg-[#0F0F12] border border-[#27272A] p-4 space-y-3">
              {slide.image && (
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-28 object-cover border border-[#2E2E34]"
                />
              )}
              <AdminInput
                label="Label"
                value={slide.label}
                onChange={(e) => {
                  const next = [...draft.slides];
                  next[idx] = { ...slide, label: e.target.value };
                  setDraft({ ...draft, slides: next });
                }}
              />
              <AdminInput
                label="Image URL"
                value={slide.image}
                onChange={(e) => {
                  const next = [...draft.slides];
                  next[idx] = { ...slide, image: e.target.value };
                  setDraft({ ...draft, slides: next });
                }}
              />
              <div className="flex items-center justify-between pt-1">
                <MediaUploadButton
                  label="Replace Image"
                  onUploaded={(asset) => {
                    const next = [...draft.slides];
                    next[idx] = { ...slide, image: asset.url };
                    setDraft({ ...draft, slides: next });
                    onToast('success', 'Slide image uploaded.');
                  }}
                  onError={(msg) => onToast('error', msg)}
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, slides: draft.slides.filter((_, i) => i !== idx) })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-400 border border-red-900/50 hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
