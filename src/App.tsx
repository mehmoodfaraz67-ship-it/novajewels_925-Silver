import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ShoppingAssistant } from './components/ShoppingAssistant';
import { useStorefront } from './context/StorefrontContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';
import { getCurrentAdmin } from './services/adminApi';
import {
  loadStoredCart,
  loadStoredWishlist,
  saveStoredCart,
  saveStoredWishlist,
} from './services/commerceService';
import type { AdminUserSummary } from './types/admin';
import { CartItem, CategoryInfo, CategorySlug, PageRoute, Product } from './types/store';

type AdminMode = 'none' | 'login' | 'dashboard';

function detectAdminMode(): AdminMode {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.replace(/^#/, '').replace(/\/+$/, '');
  if (path === '/admin/login' || hash === '/admin/login') return 'login';
  if (path === '/admin/dashboard' || hash === '/admin/dashboard' || path === '/admin' || hash === '/admin') {
    return 'dashboard';
  }
  return 'none';
}

function parseRouteFromHash(categories: CategoryInfo[], products: Product[]): PageRoute {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === '/') return { page: 'home' };
  if (hash === '/about') return { page: 'about' };
  if (hash === '/contact') return { page: 'contact' };
  if (hash === '/wishlist') return { page: 'wishlist' };
  if (hash === '/collections') return { page: 'shop', category: 'all' };
  if (hash.startsWith('/collections/')) {
    const rawCat = hash.replace('/collections/', '');
    const isValidCat = categories.some((c) => c.slug === rawCat);
    return { page: 'shop', category: isValidCat ? (rawCat as CategorySlug) : 'all' };
  }
  if (hash.startsWith('/product/')) {
    const productId = hash.replace('/product/', '');
    if (products.some((p) => p.id === productId)) {
      return { page: 'product', productId };
    }
    return { page: 'product', productId };
  }
  return { page: 'home' };
}

function routeToHash(route: PageRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'about':
      return '#/about';
    case 'contact':
      return '#/contact';
    case 'wishlist':
      return '#/wishlist';
    case 'shop':
      return route.category && route.category !== 'all'
        ? `#/collections/${route.category}`
        : '#/collections';
    case 'product':
      return `#/product/${route.productId}`;
  }
}

export default function App() {
  const { categories, products, getProductById, refreshStorefront } = useStorefront();
  const [adminMode, setAdminMode] = useState<AdminMode>(() => detectAdminMode());
  const [adminUser, setAdminUser] = useState<AdminUserSummary | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState<boolean>(() => detectAdminMode() !== 'none');

  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash(categories, products));
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadStoredCart());
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => loadStoredWishlist());
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Sync admin pathname / hash navigation
  useEffect(() => {
    const handleNavChange = () => {
      const nextAdmin = detectAdminMode();
      setAdminMode(nextAdmin);
      if (nextAdmin === 'none') {
        setRoute(parseRouteFromHash(categories, products));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleNavChange);
    window.addEventListener('popstate', handleNavChange);
    return () => {
      window.removeEventListener('hashchange', handleNavChange);
      window.removeEventListener('popstate', handleNavChange);
    };
  }, [categories, products]);

  // Verify admin session on the server whenever visiting /admin/*
  useEffect(() => {
    if (adminMode === 'none') return;
    let cancelled = false;
    setCheckingAdmin(true);
    getCurrentAdmin()
      .then((res) => {
        if (cancelled) return;
        setAdminUser(res.user);
        if (adminMode === 'login') {
          window.history.replaceState({}, '', '/admin/dashboard');
          setAdminMode('dashboard');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setAdminUser(null);
        if (adminMode === 'dashboard') {
          window.history.replaceState({}, '', '/admin/login');
          setAdminMode('login');
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAdmin(false);
      });
    return () => {
      cancelled = true;
    };
  }, [adminMode]);

  useEffect(() => {
    saveStoredCart(cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveStoredWishlist(wishlistIds);
  }, [wishlistIds]);

  const navigate = (nextRoute: PageRoute) => {
    if (adminMode !== 'none') {
      window.history.pushState({}, '', '/');
      setAdminMode('none');
    }
    setRoute(nextRoute);
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToStore = () => {
    window.history.pushState({}, '', '/');
    setAdminMode('none');
    setRoute({ page: 'home' });
    void refreshStorefront();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render Protected Admin Panel
  if (adminMode !== 'none') {
    if (checkingAdmin) {
      return (
        <div className="min-h-screen bg-[#0B0B0C] text-white flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#E4E4E7]" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#A1A1AA]">
            Verifying Admin Session
          </p>
        </div>
      );
    }

    if (adminMode === 'login' || !adminUser) {
      return (
        <AdminLoginPage
          onAuthenticated={(user) => {
            setAdminUser(user);
            window.history.pushState({}, '', '/admin/dashboard');
            setAdminMode('dashboard');
          }}
          onBackToStore={handleReturnToStore}
        />
      );
    }

    return (
      <AdminDashboardPage
        user={adminUser}
        onLogout={() => {
          setAdminUser(null);
          window.history.pushState({}, '', '/admin/login');
          setAdminMode('login');
        }}
        onViewStorefront={handleReturnToStore}
      />
    );
  }

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addProductToCart = (
    product: Product,
    selectedSize: string,
    openDrawer = false,
    quantity = 1
  ) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.selectedSize === selectedSize
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + safeQty } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          categoryLabel: product.categoryLabel,
          price: product.price,
          image: product.image,
          selectedSize,
          quantity: safeQty,
        },
      ];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const handleQuickAdd = (product: Product) => {
    addProductToCart(product, product.sizes[0] || 'Standard', false, 1);
  };

  const handleBuyNow = (product: Product, selectedSize: string) => {
    addProductToCart(product, selectedSize, false, 1);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUpdateQuantity = (productId: string, selectedSize: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.selectedSize === selectedSize
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSetCartQuantity = (productId: string, selectedSize: string, quantity: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.selectedSize === selectedSize
            ? { ...item, quantity: Math.max(0, Math.floor(quantity)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, selectedSize: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.selectedSize === selectedSize))
    );
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    navigate({ page: 'shop', category: 'all' });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const activeProduct =
    route.page === 'product' ? getProductById(route.productId) || products[0] : null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B0B0C]">
      <Header
        currentRoute={route}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        searchQuery={searchQuery}
        onNavigate={navigate}
        onOpenCart={() => setIsCartOpen(true)}
        onSearchSubmit={handleSearchSubmit}
        onOpenAdmin={() => {
          window.history.pushState({}, '', '/admin/login');
          setAdminMode('login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1 min-w-0">
        {route.page === 'home' && (
          <HomePage
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.page === 'shop' && (
          <ShopPage
            selectedCategory={route.category || 'all'}
            searchQuery={searchQuery}
            wishlistIds={wishlistIds}
            onSelectCategory={(cat) => navigate({ page: 'shop', category: cat })}
            onSearchChange={setSearchQuery}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {route.page === 'product' && activeProduct && (
          <ProductDetailPage
            product={activeProduct}
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(prod, size) => addProductToCart(prod, size, true)}
            onBuyNow={handleBuyNow}
          />
        )}

        {route.page === 'about' && <AboutPage onNavigate={navigate} />}

        {route.page === 'contact' && <ContactPage />}

        {route.page === 'wishlist' && (
          <WishlistPage
            wishlistIds={wishlistIds}
            onNavigate={navigate}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={handleQuickAdd}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        onNavigate={navigate}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cartItems}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderComplete={() => setCartItems([])}
      />

      <ShoppingAssistant
        currentRoute={route}
        cartItems={cartItems}
        wishlistIds={wishlistIds}
        isOverlayOpen={isCartOpen || isCheckoutOpen}
        onAddToCart={(product, size, qty = 1) =>
          addProductToCart(product, size, false, qty)
        }
        onSetCartQuantity={handleSetCartQuantity}
        onRemoveItem={handleRemoveItem}
        onNavigate={navigate}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCheckout={(force?: boolean) => {
          setIsCartOpen(false);
          if (force || cartItems.length > 0) {
            setIsCheckoutOpen(true);
          } else {
            setIsCartOpen(true);
          }
        }}
      />
    </div>
  );
}
