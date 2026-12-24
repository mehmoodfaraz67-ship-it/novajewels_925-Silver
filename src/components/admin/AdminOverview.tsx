import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderTree,
  Gem,
  Package,
  Plus,
  Star,
  Tag,
} from 'lucide-react';
import type { AuditLogEntry, DashboardStats } from '../../types/admin';

interface AdminOverviewProps {
  stats: DashboardStats | null;
  recentLogs: AuditLogEntry[];
  loading: boolean;
  onNavigateTab: (tab: string) => void;
}

export function AdminOverview({
  stats,
  recentLogs,
  loading,
  onNavigateTab,
}: AdminOverviewProps) {
  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: Package },
    { label: 'Total Categories', value: stats?.totalCategories ?? 0, icon: FolderTree },
    { label: 'Rings', value: stats?.totalRings ?? 0, icon: Gem },
    { label: 'Pendants & Necklaces', value: stats?.totalPendants ?? 0, icon: Gem },
    { label: 'Ear Studs', value: stats?.totalEarstuds ?? 0, icon: Gem },
    { label: 'Bracelets', value: stats?.totalBracelets ?? 0, icon: Gem },
    { label: 'Featured Products', value: stats?.featuredProducts ?? 0, icon: Star },
    { label: 'Available Stock', value: stats?.availableProducts ?? 0, icon: CheckCircle2 },
    { label: 'Out of Stock', value: stats?.outOfStockProducts ?? 0, icon: AlertCircle },
    { label: 'Active Sales', value: stats?.activeSalesCount ?? 0, icon: Tag },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#27272A] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#A1A1AA]">
            Executive Overview
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-white mt-1">
            Nova Jewels Dashboard
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Live database metrics calculated directly from your 925 sterling silver catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#0B0B0C] text-xs font-semibold uppercase tracking-wider hover:bg-[#E4E4E7] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Products</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('banners')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#3F3F46] text-white text-xs font-medium uppercase tracking-wider hover:bg-[#1C1C22] transition-colors cursor-pointer"
          >
            <span>Edit Homepage</span>
          </button>
        </div>
      </div>

      {/* Live Statistics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-[#141418] border border-[#27272A] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-[#71717A] shrink-0" strokeWidth={1.5} />
              </div>
              <p className="font-display text-3xl font-medium text-white tabular-nums">
                {loading ? '—' : card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Category Breakdown & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#141418] border border-[#27272A] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-white">Catalog Health</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('categories')}
              className="text-xs text-[#A1A1AA] hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Categories
            </button>
          </div>
          <div className="space-y-3 text-sm">
            {[
              { label: 'Total Earrings', value: stats?.totalEarrings ?? 0 },
              { label: 'Total Jewelry Sets', value: stats?.totalJewelrySets ?? 0 },
              { label: 'Draft Products', value: stats?.draftProducts ?? 0 },
              { label: 'Available Pieces', value: stats?.availableProducts ?? 0 },
              { label: 'Out-of-Stock Pieces', value: stats?.outOfStockProducts ?? 0 },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2.5 border-b border-[#222228] last:border-b-0"
              >
                <span className="text-[#A1A1AA]">{row.label}</span>
                <span className="font-medium text-white tabular-nums">{loading ? '—' : row.value}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab('sales')}
              className="px-3 py-2.5 bg-[#1C1C22] border border-[#2E2E34] text-xs font-medium text-white hover:bg-[#27272E] transition-colors cursor-pointer"
            >
              Sale Campaigns
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('media')}
              className="px-3 py-2.5 bg-[#1C1C22] border border-[#2E2E34] text-xs font-medium text-white hover:bg-[#27272E] transition-colors cursor-pointer"
            >
              Media Library
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#141418] border border-[#27272A] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-white">Recent Updates</h2>
            <span className="text-xs text-[#71717A] inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Audit log</span>
            </span>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-sm text-[#71717A] py-8 text-center">
              No recent administrative updates recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#222228] max-h-[360px] overflow-y-auto pr-1">
              {recentLogs.map((log) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{log.summary}</p>
                    <p className="text-xs text-[#71717A]">
                      {log.actorEmail} · {log.entityType.toUpperCase()} · {log.action.toUpperCase()}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#71717A] tabular-nums shrink-0">
                    {new Date(log.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
