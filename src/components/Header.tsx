import { useEffect, useState } from 'react';
import { Menu, Search, Shield, ShoppingBag, X } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { CategorySlug, PageRoute } from '../types/store';
import { NovaLogo } from './NovaLogo';

interface HeaderProps {
  currentRoute: PageRoute;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
  onSearchSubmit: (query: string) => void;
  onOpenAdmin?: () => void;
}

export function Header({
  currentRoute,
  cartCount,
  wishlistCount,
  searchQuery,
  onNavigate,
  onOpenCart,
  onSearchSubmit,
  onOpenAdmin,
}: HeaderProps) {
  const { categories, settings, activeSales } = useStorefront();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState(searchQuery);
  const activeBannerText =
    activeSales.find((s) => s.bannerText?.trim())?.bannerText ||
    (settings.homepage.promoBannerEnabled ? settings.homepage.promoBannerText : '');

  useEffect(() => {
    setDraftQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen, mobileMenuOpen]);

  const isNavActive = (page: PageRoute['page']) => currentRoute.page === page;

  const handleLinkClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    onNavigate(route);
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(draftQuery);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E4E7] text-[#0B0B0C]">
      {activeBannerText && (
        <div className="bg-[#0B0B0C] text-white text-[11px] sm:text-xs tracking-wide text-center px-4 py-1.5">
          {activeBannerText}
        </div>
      )}
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-10 h-14 sm:h-16 md:h-[72px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Lockup */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 text-[#0B0B0C] hover:text-[#52525B] focus-visible:outline-2 focus-visible:outline-[#0B0B0C] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'home' })}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0C] cursor-pointer"
          >
            <NovaLogo
              tone="dark"
              logoUrl={settings.branding.logoUrl}
              wordmark={settings.branding.headerWordmark}
            />
          </button>
        </div>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-4 lg:gap-7 xl:gap-8">
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'home' })}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              isNavActive('home')
                ? 'text-[#0B0B0C] border-[#0B0B0C]'
                : 'text-[#71717A] border-transparent hover:text-[#0B0B0C]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'shop', category: 'all' })}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              isNavActive('shop') || isNavActive('product')
                ? 'text-[#0B0B0C] border-[#0B0B0C]'
                : 'text-[#71717A] border-transparent hover:text-[#0B0B0C]'
            }`}
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'about' })}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              isNavActive('about')
                ? 'text-[#0B0B0C] border-[#0B0B0C]'
                : 'text-[#71717A] border-transparent hover:text-[#0B0B0C]'
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'contact' })}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              isNavActive('contact')
                ? 'text-[#0B0B0C] border-[#0B0B0C]'
                : 'text-[#71717A] border-transparent hover:text-[#0B0B0C]'
            }`}
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick({ page: 'wishlist' })}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer tabular-nums ${
              isNavActive('wishlist')
                ? 'text-[#0B0B0C] border-[#0B0B0C]'
                : 'text-[#71717A] border-transparent hover:text-[#0B0B0C]'
            }`}
          >
            {wishlistCount > 0 ? `Wishlist (${wishlistCount})` : 'Wishlist'}
          </button>
        </nav>

        {/* Zone 3: Search & Primary Shopping Bag Action */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Search jewelry"
            aria-expanded={searchOpen}
            className="inline-flex items-center justify-center w-10 h-10 text-[#52525B] hover:text-[#0B0B0C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
          >
            {searchOpen ? <X className="w-[18px] h-[18px]" /> : <Search className="w-[18px] h-[18px]" />}
          </button>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen(false);
                onOpenAdmin();
              }}
              aria-label="Open Admin Panel"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[38px] sm:min-h-[40px] py-2 border border-[#D4D4D8] bg-white text-[#0B0B0C] text-xs font-medium tracking-wide hover:border-[#0B0B0C] hover:bg-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C]"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(false);
              onOpenCart();
            }}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 min-h-[38px] sm:min-h-[40px] py-2 bg-[#0B0B0C] text-white text-xs font-medium tracking-wide hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C]"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
          <form
            onSubmit={handleSearchFormSubmit}
            className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-10 py-3 flex items-center gap-2 sm:gap-3"
          >
            <Search className="w-4 h-4 text-[#71717A] shrink-0" />
            <input
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Search 925 rings, necklaces, bracelets, SKU..."
              autoFocus
              className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-[#0B0B0C] placeholder:text-[#71717A] focus:outline-none"
            />
            {draftQuery && (
              <button
                type="button"
                onClick={() => {
                  setDraftQuery('');
                  onSearchSubmit('');
                }}
                className="text-xs text-[#71717A] hover:text-[#0B0B0C] px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="px-3.5 sm:px-4 py-2 bg-[#0B0B0C] text-white text-xs font-medium hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[#E4E4E7] bg-white px-4 py-5 space-y-5 max-h-[calc(100dvh-3.5rem)] overflow-y-auto shadow-lg"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {[
              { label: 'Home', route: { page: 'home' } as PageRoute },
              { label: 'All Collections', route: { page: 'shop', category: 'all' } as PageRoute },
              { label: 'About NovaJewels', route: { page: 'about' } as PageRoute },
              { label: 'Contact & WhatsApp', route: { page: 'contact' } as PageRoute },
              {
                label: wishlistCount > 0 ? `Wishlist (${wishlistCount})` : 'Wishlist',
                route: { page: 'wishlist' } as PageRoute,
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className="text-left min-h-[44px] py-2.5 px-3 text-base font-medium text-[#0B0B0C] hover:bg-[#F4F4F5] active:bg-[#E4E4E7] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(false);
                  onOpenAdmin();
                }}
                className="mt-1 flex items-center gap-2 text-left min-h-[44px] py-2.5 px-3 text-base font-medium text-[#0B0B0C] border border-[#E4E4E7] bg-[#FAFAFA] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Admin Panel</span>
              </button>
            )}
          </nav>

          <div className="pt-4 border-t border-[#E4E4E7]">
            <p className="text-xs font-medium text-[#71717A] tracking-wider uppercase px-3 mb-2.5">
              925 Sterling Categories
            </p>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() =>
                    handleLinkClick({ page: 'shop', category: cat.slug as CategorySlug })
                  }
                  className="text-left min-h-[42px] px-3 py-2 text-sm text-[#52525B] bg-[#FAFAFA] border border-[#E4E4E7] hover:bg-[#F4F4F5] hover:text-[#0B0B0C] transition-colors cursor-pointer"
                >
                  {cat.shortName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
