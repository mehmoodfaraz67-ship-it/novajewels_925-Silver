import { useEffect, useState } from 'react';
import { Database, ExternalLink, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import {
  changeAdminPassword,
  migrateLegacyProducts,
  updateAdminSetting,
} from '../../services/adminApi';
import type { SiteSettingsMap } from '../../types/admin';
import { AdminInput, AdminTextarea, MediaUploadButton } from './AdminUi';

export type SettingsTabMode = 'content' | 'contact' | 'whatsapp' | 'seo' | 'settings';

interface AdminContentSettingsProps {
  mode: SettingsTabMode;
  settings: SiteSettingsMap;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export function AdminContentSettings({
  mode,
  settings,
  onRefresh,
  onToast,
}: AdminContentSettingsProps) {
  const [content, setContent] = useState(settings.content);
  const [contact, setContact] = useState(settings.contact);
  const [seo, setSeo] = useState(settings.seo);
  const [branding, setBranding] = useState(settings.branding);
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [migrating, setMigrating] = useState(false);

  useEffect(() => {
    setContent(settings.content);
    setContact(settings.contact);
    setSeo(settings.seo);
    setBranding(settings.branding);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (mode === 'content') {
        await updateAdminSetting('content', content);
      } else if (mode === 'contact' || mode === 'whatsapp') {
        await updateAdminSetting('contact', contact);
      } else if (mode === 'seo') {
        await updateAdminSetting('seo', seo);
      } else if (mode === 'settings') {
        await updateAdminSetting('branding', branding);
      }
      onToast('success', 'Settings saved and synced to the live storefront.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 10) {
      onToast('error', 'New password must be at least 10 characters.');
      return;
    }
    setChangingPass(true);
    try {
      await changeAdminPassword(newPassword);
      setNewPassword('');
      onToast('success', 'Admin password updated securely.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setChangingPass(false);
    }
  };

  const handleMigrateLegacy = async () => {
    setMigrating(true);
    try {
      const candidateKeys = ['novajewels_products', 'novajewels_catalog', 'products'];
      const found: Record<string, unknown>[] = [];
      for (const k of candidateKeys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              if (item && typeof item === 'object' && 'name' in item && 'sku' in item) {
                found.push(item as Record<string, unknown>);
              }
            }
          }
        } catch {
          // Skip invalid JSON
        }
      }
      if (found.length === 0) {
        onToast('success', 'No legacy LocalStorage product records found in this browser.');
        return;
      }
      const res = await migrateLegacyProducts(found);
      onToast('success', `Migration complete: ${res.imported} imported, ${res.skipped} skipped.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Migration failed.');
    } finally {
      setMigrating(false);
    }
  };

  const titleMap: Record<SettingsTabMode, { eyebrow: string; title: string; desc: string }> = {
    content: {
      eyebrow: 'Editorial Copy',
      title: 'Website Content Management',
      desc: 'Edit About Us page, 925 material pillars, care guide, shipping thresholds, and store policies.',
    },
    contact: {
      eyebrow: 'Concierge Details',
      title: 'Contact Settings',
      desc: 'Manage business email, phone number, Karachi studio address, hours, and social media links.',
    },
    whatsapp: {
      eyebrow: 'Order Dispatch',
      title: 'WhatsApp Settings',
      desc: 'Configure the official WhatsApp Business number used across checkout, cart, and product inquiries.',
    },
    seo: {
      eyebrow: 'Search Visibility',
      title: 'SEO Settings',
      desc: 'Update website page titles and meta descriptions applied dynamically across your storefront.',
    },
    settings: {
      eyebrow: 'System & Brand',
      title: 'Website Settings',
      desc: 'Update Nova Jewels logo, favicon, header wordmark, footer copy, security, and data migration.',
    },
  };

  const header = titleMap[mode];
  const cleanWaDigits = contact.whatsappNumber.replace(/\D/g, '') || '923182391065';
  const waPreviewUrl = `https://api.whatsapp.com/send?phone=${cleanWaDigits}&text=${encodeURIComponent(
    contact.whatsappGreetingMessage || 'Hello NovaJewels Concierge'
  )}`;

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
            {header.eyebrow}
          </p>
          <h1 className="font-display text-3xl font-medium text-white mt-1">{header.title}</h1>
          <p className="text-sm text-[#A1A1AA] mt-1">{header.desc}</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

      {mode === 'content' && (
        <div className="space-y-6">
          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">About Us Hero</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminInput
                label="Eyebrow Label"
                value={content.aboutEyebrow}
                onChange={(e) => setContent({ ...content, aboutEyebrow: e.target.value })}
              />
              <AdminInput
                label="CTA Button Label"
                value={content.aboutCtaLabel}
                onChange={(e) => setContent({ ...content, aboutCtaLabel: e.target.value })}
              />
            </div>
            <AdminInput
              label="Main Heading"
              value={content.aboutHeading}
              onChange={(e) => setContent({ ...content, aboutHeading: e.target.value })}
            />
            <AdminTextarea
              label="Description"
              rows={3}
              value={content.aboutDescription}
              onChange={(e) => setContent({ ...content, aboutDescription: e.target.value })}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                About Image URL
              </span>
              <MediaUploadButton
                label="Upload Image"
                onUploaded={(asset) => {
                  setContent((prev) => ({ ...prev, aboutImageUrl: asset.url }));
                  onToast('success', 'About image uploaded.');
                }}
                onError={(msg) => onToast('error', msg)}
              />
            </div>
            <AdminInput
              value={content.aboutImageUrl}
              onChange={(e) => setContent({ ...content, aboutImageUrl: e.target.value })}
            />
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Material Integrity &amp; 4 Boxes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminInput
                label="Eyebrow"
                value={content.materialEyebrow}
                onChange={(e) => setContent({ ...content, materialEyebrow: e.target.value })}
              />
              <AdminInput
                label="Heading"
                value={content.materialHeading}
                onChange={(e) => setContent({ ...content, materialHeading: e.target.value })}
              />
            </div>
            <AdminTextarea
              label="Material Description"
              rows={3}
              value={content.materialDescription}
              onChange={(e) => setContent({ ...content, materialDescription: e.target.value })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {content.materialPillars.map((pillar, idx) => (
                <div key={idx} className="bg-[#0F0F12] border border-[#27272A] p-4 space-y-3">
                  <AdminInput
                    label={`About Box ${idx + 1} Heading`}
                    value={pillar.title}
                    onChange={(e) => {
                      const next = [...content.materialPillars];
                      next[idx] = { ...pillar, title: e.target.value };
                      setContent({ ...content, materialPillars: next });
                    }}
                  />
                  <AdminTextarea
                    label={`About Box ${idx + 1} Text`}
                    rows={2}
                    value={pillar.text}
                    onChange={(e) => {
                      const next = [...content.materialPillars];
                      next[idx] = { ...pillar, text: e.target.value };
                      setContent({ ...content, materialPillars: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Homepage “Why Choose NovaJewels” Boxes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.whyChoosePillars.map((pillar, idx) => (
                <div key={idx} className="bg-[#0F0F12] border border-[#27272A] p-4 space-y-3">
                  <AdminInput
                    label={`Pillar ${idx + 1} Heading`}
                    value={pillar.title}
                    onChange={(e) => {
                      const next = [...content.whyChoosePillars];
                      next[idx] = { ...pillar, title: e.target.value };
                      setContent({ ...content, whyChoosePillars: next });
                    }}
                  />
                  <AdminTextarea
                    label={`Pillar ${idx + 1} Text`}
                    rows={2}
                    value={pillar.text}
                    onChange={(e) => {
                      const next = [...content.whyChoosePillars];
                      next[idx] = { ...pillar, text: e.target.value };
                      setContent({ ...content, whyChoosePillars: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Policies &amp; Shipping Rates (PKR)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AdminInput
                label="Free Delivery Threshold (PKR)"
                type="number"
                min={0}
                value={content.freeShippingThreshold}
                onChange={(e) =>
                  setContent({ ...content, freeShippingThreshold: Number(e.target.value) || 0 })
                }
              />
              <AdminInput
                label="Standard Insured Delivery Fee (PKR)"
                type="number"
                min={0}
                value={content.standardShippingFee}
                onChange={(e) =>
                  setContent({ ...content, standardShippingFee: Number(e.target.value) || 0 })
                }
              />
            </div>
            <AdminTextarea
              label="Jewellery Care Instructions"
              rows={2}
              value={content.careInstructions}
              onChange={(e) => setContent({ ...content, careInstructions: e.target.value })}
            />
            <AdminTextarea
              label="Shipping Policy"
              rows={2}
              value={content.shippingPolicy}
              onChange={(e) => setContent({ ...content, shippingPolicy: e.target.value })}
            />
            <AdminTextarea
              label="Return & Exchange Policy"
              rows={2}
              value={content.returnPolicy}
              onChange={(e) => setContent({ ...content, returnPolicy: e.target.value })}
            />
          </section>
        </div>
      )}

      {mode === 'contact' && (
        <div className="space-y-6">
          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Business Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminInput
                label="Business Email"
                type="email"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
              />
              <AdminInput
                label="Phone Display Number"
                value={contact.phoneDisplay}
                onChange={(e) => setContact({ ...contact, phoneDisplay: e.target.value })}
              />
              <AdminInput
                label="Location / Address"
                value={contact.address}
                onChange={(e) => setContact({ ...contact, address: e.target.value })}
              />
              <AdminInput
                label="Business Hours"
                value={contact.businessHours}
                onChange={(e) => setContact({ ...contact, businessHours: e.target.value })}
              />
            </div>
            <AdminInput
              label="Contact Page Eyebrow"
              value={contact.contactEyebrow}
              onChange={(e) => setContact({ ...contact, contactEyebrow: e.target.value })}
            />
            <AdminInput
              label="Contact Page Heading"
              value={contact.contactHeading}
              onChange={(e) => setContact({ ...contact, contactHeading: e.target.value })}
            />
            <AdminTextarea
              label="Contact Page Description"
              rows={2}
              value={contact.contactDescription}
              onChange={(e) => setContact({ ...contact, contactDescription: e.target.value })}
            />
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-white">Social Media Links</h2>
              <button
                type="button"
                onClick={() =>
                  setContact({
                    ...contact,
                    socialLinks: [...contact.socialLinks, { name: '', handle: '', href: 'https://' }],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#3F3F46] text-xs text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>
            <div className="space-y-3">
              {contact.socialLinks.map((social, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#0F0F12] border border-[#27272A] p-3 items-end"
                >
                  <div className="md:col-span-3">
                    <AdminInput
                      label="Platform"
                      value={social.name}
                      onChange={(e) => {
                        const next = [...contact.socialLinks];
                        next[idx] = { ...social, name: e.target.value };
                        setContact({ ...contact, socialLinks: next });
                      }}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <AdminInput
                      label="Handle"
                      value={social.handle}
                      onChange={(e) => {
                        const next = [...contact.socialLinks];
                        next[idx] = { ...social, handle: e.target.value };
                        setContact({ ...contact, socialLinks: next });
                      }}
                    />
                  </div>
                  <div className="md:col-span-5">
                    <AdminInput
                      label="URL"
                      value={social.href}
                      onChange={(e) => {
                        const next = [...contact.socialLinks];
                        next[idx] = { ...social, href: e.target.value };
                        setContact({ ...contact, socialLinks: next });
                      }}
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setContact({
                          ...contact,
                          socialLinks: contact.socialLinks.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2.5 text-red-400 border border-red-900/50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {mode === 'whatsapp' && (
        <section className="bg-[#141418] border border-[#27272A] p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="WhatsApp Business Number (international digits, e.g. 923182391065)"
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
            />
            <AdminInput
              label="Display Number (e.g. 0318-2391065)"
              value={contact.whatsappDisplay}
              onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
            />
            <AdminInput
              label="WhatsApp Button Label"
              value={contact.whatsappButtonLabel}
              onChange={(e) => setContact({ ...contact, whatsappButtonLabel: e.target.value })}
            />
            <AdminInput
              label="Contact Card Heading"
              value={contact.whatsappCardHeading}
              onChange={(e) => setContact({ ...contact, whatsappCardHeading: e.target.value })}
            />
          </div>
          <AdminTextarea
            label="Contact Card Description"
            rows={2}
            value={contact.whatsappCardDescription}
            onChange={(e) => setContact({ ...contact, whatsappCardDescription: e.target.value })}
          />
          <AdminTextarea
            label="Default Prefilled WhatsApp Greeting Message"
            rows={3}
            value={contact.whatsappGreetingMessage}
            onChange={(e) => setContact({ ...contact, whatsappGreetingMessage: e.target.value })}
          />
          <div className="pt-2 border-t border-[#222228] flex items-center justify-between flex-wrap gap-3">
            <p className="text-xs text-[#A1A1AA]">
              All cart, checkout, product inquiry, footer, and AI assistant WhatsApp links sync automatically.
            </p>
            <a
              href={waPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#3F3F46] text-xs font-medium text-white hover:bg-[#1C1C22]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Test WhatsApp Link</span>
            </a>
          </div>
        </section>
      )}

      {mode === 'seo' && (
        <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
          <AdminInput
            label="Default Site Title"
            value={seo.siteTitle}
            onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })}
          />
          <AdminTextarea
            label="Meta Description"
            rows={3}
            value={seo.siteDescription}
            onChange={(e) => setSeo({ ...seo, siteDescription: e.target.value })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminInput
              label="Homepage Title"
              value={seo.homeTitle}
              onChange={(e) => setSeo({ ...seo, homeTitle: e.target.value })}
            />
            <AdminInput
              label="Collections Page Title"
              value={seo.collectionsTitle}
              onChange={(e) => setSeo({ ...seo, collectionsTitle: e.target.value })}
            />
            <AdminInput
              label="About Page Title"
              value={seo.aboutTitle}
              onChange={(e) => setSeo({ ...seo, aboutTitle: e.target.value })}
            />
            <AdminInput
              label="Contact Page Title"
              value={seo.contactTitle}
              onChange={(e) => setSeo({ ...seo, contactTitle: e.target.value })}
            />
          </div>
        </section>
      )}

      {mode === 'settings' && (
        <div className="space-y-6">
          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Branding, Logo &amp; Footer</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <AdminInput
                label="Brand Name"
                value={branding.brandName}
                onChange={(e) => setBranding({ ...branding, brandName: e.target.value })}
              />
              <AdminInput
                label="Header Wordmark"
                value={branding.headerWordmark}
                onChange={(e) => setBranding({ ...branding, headerWordmark: e.target.value })}
              />
              <AdminInput
                label="Tagline"
                value={branding.tagline}
                onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Website Logo URL
                  </span>
                  <MediaUploadButton
                    label="Upload Logo"
                    onUploaded={(asset) => {
                      setBranding((prev) => ({ ...prev, logoUrl: asset.url }));
                      onToast('success', 'Logo uploaded.');
                    }}
                    onError={(msg) => onToast('error', msg)}
                  />
                </div>
                <AdminInput
                  value={branding.logoUrl}
                  onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Website Favicon URL
                  </span>
                  <MediaUploadButton
                    label="Upload Favicon"
                    onUploaded={(asset) => {
                      setBranding((prev) => ({ ...prev, faviconUrl: asset.url }));
                      onToast('success', 'Favicon uploaded.');
                    }}
                    onError={(msg) => onToast('error', msg)}
                  />
                </div>
                <AdminInput
                  value={branding.faviconUrl}
                  onChange={(e) => setBranding({ ...branding, faviconUrl: e.target.value })}
                />
              </div>
            </div>

            <AdminTextarea
              label="Footer Brand Summary"
              rows={2}
              value={branding.footerSummary}
              onChange={(e) => setBranding({ ...branding, footerSummary: e.target.value })}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AdminInput
                label="Footer Trust Line"
                value={branding.footerTrustLine}
                onChange={(e) => setBranding({ ...branding, footerTrustLine: e.target.value })}
              />
              <AdminInput
                label="Footer Standards Line"
                value={branding.footerStandardsLine}
                onChange={(e) => setBranding({ ...branding, footerStandardsLine: e.target.value })}
              />
            </div>
            <AdminInput
              label="Copyright Line"
              value={branding.copyrightLine}
              onChange={(e) => setBranding({ ...branding, copyrightLine: e.target.value })}
            />
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-4">
            <h2 className="font-display text-xl text-white">Admin Security &amp; Password</h2>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              When configured via server environment variables (<code className="text-white">ADMIN_PASSWORD_HASH</code> or{' '}
              <code className="text-white">ADMIN_PASSWORD</code>), update credentials in your environment settings / secrets panel.
              Otherwise, you can rotate the bcrypt-hashed admin password below.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 10 chars)"
                className="flex-1 px-3.5 py-2.5 bg-[#0F0F12] border border-[#2E2E34] text-sm text-white placeholder:text-[#71717A] focus:border-white focus:outline-none"
              />
              <button
                type="button"
                disabled={changingPass}
                onClick={handleChangePassword}
                className="px-4 py-2.5 border border-[#3F3F46] text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C1C22] disabled:opacity-50 cursor-pointer"
              >
                {changingPass ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </section>

          <section className="bg-[#141418] border border-[#27272A] p-6 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Database className="w-4 h-4 text-[#A1A1AA]" />
              <h2 className="font-display text-xl font-medium">Legacy LocalStorage Migration</h2>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Safely imports any older browser-stored catalog products into PostgreSQL without
              overwriting existing database records (skips duplicate IDs/SKUs).
            </p>
            <button
              type="button"
              disabled={migrating}
              onClick={handleMigrateLegacy}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#3F3F46] text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C1C22] disabled:opacity-50 cursor-pointer"
            >
              {migrating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Scan &amp; Import Legacy Records</span>
            </button>
          </section>
        </div>
      )}
    </form>
  );
}
