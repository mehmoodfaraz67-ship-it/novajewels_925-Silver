import { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import {
  buildWhatsAppOrderUrl,
  formatPrice,
} from '../services/commerceService';
import { CartItem, PageRoute } from '../types/store';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, selectedSize: string, delta: number) => void;
  onRemoveItem: (productId: string, selectedSize: string) => void;
  onProceedToCheckout: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onNavigate,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const { settings, calculateShippingLive } = useStorefront();
  if (!isOpen) return null;

  const freeThreshold = settings.content.freeShippingThreshold ?? 25000;
  const standardFee = settings.content.standardShippingFee ?? 500;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShippingLive(subtotal);
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, freeThreshold)) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-dvh flex flex-col border-l border-[#E4E4E7] shadow-2xl">
        {/* White Drawer Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 bg-white text-[#0B0B0C] border-b border-[#E4E4E7] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#0B0B0C]" />
            <h2 className="font-display text-2xl font-semibold text-[#0B0B0C]">Your Bag</h2>
            <span className="text-xs text-[#71717A] tabular-nums">
              ({items.reduce((sum, item) => sum + item.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 -mr-1.5 flex items-center justify-center text-[#71717A] hover:text-[#0B0B0C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Complimentary Shipping Progress */}
        {items.length > 0 && (
          <div className="px-4 sm:px-6 py-3 bg-[#F4F4F5] border-b border-[#E4E4E7] shrink-0">
            <p className="text-xs text-[#3F3F46] mb-2 tabular-nums">
              {remainingForFreeShipping === 0
                ? 'Complimentary insured courier delivery unlocked.'
                : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary insured delivery.`}
            </p>
            <div className="h-1 w-full bg-[#D4D4D8] overflow-hidden">
              <div
                className="h-full bg-[#0B0B0C] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Itemized List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 divide-y divide-[#E4E4E7]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <ShoppingBag className="w-10 h-10 text-[#A1A1AA] mb-4" strokeWidth={1.25} />
              <p className="font-display text-2xl font-medium text-[#0B0B0C] mb-2">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#71717A] mb-6 max-w-xs">
                Explore our hallmarked 925 sterling silver rings, necklaces, bracelets, and curated sets.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'shop', category: 'all' });
                }}
                className="px-6 py-3 bg-[#0B0B0C] text-white text-xs font-medium tracking-wide hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={`${item.productId}-${item.selectedSize}`} className="py-4 first:pt-0 flex gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate({ page: 'product', productId: item.productId });
                  }}
                  className="w-20 sm:w-24 aspect-[4/3] shrink-0 bg-[#F4F4F5] border border-[#E4E4E7] cursor-pointer"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full"
                    fallbackTitle={item.name}
                  />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate({ page: 'product', productId: item.productId });
                        }}
                        className="text-left text-sm font-semibold text-[#0B0B0C] hover:text-[#52525B] transition-colors leading-snug cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.selectedSize)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#A1A1AA] hover:text-[#0B0B0C] transition-colors p-2 -mr-2 -mt-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#71717A] mt-0.5 truncate">
                      {item.selectedSize} <span aria-hidden="true">·</span> {item.sku}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="inline-flex items-center border border-[#D4D4D8]">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.selectedSize, -1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium text-[#0B0B0C] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.productId, item.selectedSize, 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#52525B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#0B0B0C] tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Actions */}
        {items.length > 0 && (
          <div className="px-4 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-[#E4E4E7] bg-[#F4F4F5] space-y-4 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#0B0B0C]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#52525B]">
                <span>Insured Delivery</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#D4D4D8] flex items-center justify-between font-semibold text-[#0B0B0C]">
                <span>Total</span>
                <span className="text-base tabular-nums">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="w-full min-h-[46px] py-3.5 bg-[#0B0B0C] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <a
                href={buildWhatsAppOrderUrl(
                  items,
                  undefined,
                  undefined,
                  settings.contact.whatsappNumber,
                  freeThreshold,
                  standardFee
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-3 border border-[#D4D4D8] bg-white text-[#0B0B0C] text-xs font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#E4E4E7] transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Order via WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
