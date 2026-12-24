import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Phone,
  Search,
  Settings,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { AdminBanners } from '../../components/admin/AdminBanners';
import { AdminCategories } from '../../components/admin/AdminCategories';
import { AdminCollections } from '../../components/admin/AdminCollections';
import { AdminContentSettings } from '../../components/admin/AdminContentSettings';
import { AdminMediaLibrary } from '../../components/admin/AdminMediaLibrary';
import { AdminOverview } from '../../components/admin/AdminOverview';
import { AdminProducts } from '../../components/admin/AdminProducts';
import { AdminSales } from '../../components/admin/AdminSales';
import { AdminToastBar, type ToastMessage } from '../../components/admin/AdminUi';
import { NovaLogo } from '../../components/NovaLogo';
import { useStorefront } from '../../context/StorefrontContext';
import {
  fetchAdminCategories,
  fetchAdminMedia,
  fetchAdminProducts,
  fetchAdminSales,
  fetchAdminSettings,
  fetchDashboard,
  logoutAdmin,
} from '../../services/adminApi';
import type {
  AdminUserSummary,
  AuditLogEntry,
  DashboardStats,
  MediaAsset,
  SaleCampaign,
  SiteSettingsMap,
} from '../../types/admin';
import type { CategoryInfo, Product } from '../../types/store';

interface AdminDashboardPageProps {
  user: AdminUserSummary;
  onLogout: () => void;
  onViewStorefront: () => void;
}

type AdminTab =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'collections'
  | 'featured'
  | 'banners'
  | 'content'
  | 'media'
  | 'sales'
  | 'contact'
  | 'whatsapp'
  | 'seo'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'collections', label: 'Collections', icon: Layers },
  { id: 'featured', label: 'Featured Products', icon: Star },
  { id: 'banners', label: 'Banner Management', icon: ImageIcon },
  { id: 'content', label: 'Website Content', icon: FileText },
  { id: 'media', label: 'Image Management', icon: ImageIcon },
  { id: 'sales', label: 'Sale & Discounts', icon: Tag },
  { id: 'contact', label: 'Contact Settings', icon: Phone },
  { id: 'whatsapp', label: 'WhatsApp Settings', icon: MessageCircle },
  { id: 'seo', label: 'SEO Settings', icon: Search },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboardPage({
  user,
  onLogout,
  onViewStorefront,
}: AdminDashboardPageProps) {
  const { settings: storefrontSettings, refreshStorefront } = useStorefront();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLogEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [sales, setSales] = useState<SaleCampaign[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [adminSettings, setAdminSettings] = useState<SiteSettingsMap>(storefrontSettings);
  const [dbConnected, setDbConnected] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, prodRes, catRes, saleRes, mediaRes, settingsRes] = await Promise.all([
        fetchDashboard(),
        fetchAdminProducts(),
        fetchAdminCategories(),
        fetchAdminSales(),
        fetchAdminMedia(),
        fetchAdminSettings(),
      ]);
      setStats(dashRes.stats);
      setRecentLogs(dashRes.recentLogs);
      setDbConnected(dashRes.dbConnected !== false);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
      setSales(saleRes.sales);
      setMedia(mediaRes.media);
      setAdminSettings(settingsRes.settings);
      await refreshStorefront();
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        onLogout();
        return;
      }
      pushToast('error', err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [onLogout, pushToast, refreshStorefront]);

  useEffect(() => {
    document.title = 'Admin Dashboard — Nova Jewels';
    void loadAll();
  }, [loadAll]);

  const handleLogoutClick = async () => {
    await logoutAdmin();
    onLogout();
  };

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0E0E11] border-r border-[#232329]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#232329] shrink-0">
        {!collapsed && (
          <NovaLogo
            tone="light"
            logoUrl={adminSettings.branding.logoUrl}
            wordmark={adminSettings.branding.headerWordmark}
          />
        )}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex items-center justify-center w-8 h-8 text-[#A1A1AA] hover:text-white border border-[#27272A] cursor-pointer"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 text-[#A1A1AA] hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#0B0B0C]'
                  : 'text-[#A1A1AA] hover:text-white hover:bg-[#19191F]'
              } ${collapsed ? 'justify-center' : 'text-left'}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#232329] shrink-0">
        <button
          type="button"
          onClick={handleLogoutClick}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-red-300 hover:bg-red-950/30 border border-transparent hover:border-red-900/50 transition-colors cursor-pointer ${
            collapsed ? 'justify-center' : 'text-left'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 h-16 bg-[#0E0E11]/95 backdrop-blur border-b border-[#232329] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-[#D4D4D8] border border-[#27272A] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#71717A] truncate">
                Nova Jewels Admin Panel
              </p>
              <p className="text-sm font-medium text-white truncate">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onViewStorefront}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 border border-[#2E2E34] text-xs text-[#D4D4D8] hover:text-white hover:border-white transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>
            <div className="hidden md:flex flex-col items-end leading-tight">
              <span className="text-xs font-medium text-white">{user.name}</span>
              <span className="text-[10px] text-[#71717A]">{user.email}</span>
            </div>
            <button
              type="button"
              onClick={handleLogoutClick}
              aria-label="Logout"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1B1B21] border border-[#2E2E34] text-xs text-[#E4E4E7] hover:bg-red-950/40 hover:border-red-900/60 hover:text-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Active Panel */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {!dbConnected && (
            <div className="mb-6 px-4 py-3 bg-[#17171D] border border-[#3F3F46] text-xs text-[#E4E4E7] leading-relaxed">
              <strong className="font-semibold text-white">Local Storage Mode Active:</strong> All product, category, banner, sale, and content changes save directly to your browser&apos;s <code className="px-1 py-0.5 bg-black/50 text-zinc-200">localStorage</code> and update this storefront immediately. To sync edits across all devices and visitors, add a PostgreSQL <code className="px-1 py-0.5 bg-black/50 text-zinc-200">DATABASE_URL</code> in Vercel Environment Variables later.
            </div>
          )}
          {activeTab === 'dashboard' && (
            <AdminOverview
              stats={stats}
              recentLogs={recentLogs}
              loading={loading}
              onNavigateTab={(t) => handleSelectTab(t as AdminTab)}
            />
          )}

          {activeTab === 'products' && (
            <AdminProducts
              products={products}
              categories={categories}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {activeTab === 'categories' && (
            <AdminCategories
              categories={categories}
              products={products}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {(activeTab === 'collections' || activeTab === 'featured') && (
            <AdminCollections
              mode={activeTab}
              products={products}
              categories={categories}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {activeTab === 'banners' && (
            <AdminBanners
              settings={adminSettings.homepage}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaLibrary
              media={media}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {activeTab === 'sales' && (
            <AdminSales
              sales={sales}
              products={products}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}

          {(activeTab === 'content' ||
            activeTab === 'contact' ||
            activeTab === 'whatsapp' ||
            activeTab === 'seo' ||
            activeTab === 'settings') && (
            <AdminContentSettings
              mode={activeTab}
              settings={adminSettings}
              onRefresh={loadAll}
              onToast={pushToast}
            />
          )}
        </main>
      </div>

      <AdminToastBar
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
