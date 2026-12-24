import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import {
  buildWhatsAppOrderMessage,
  formatPrice,
  generateOrderNumber,
} from '../services/commerceService';
import {
  CartItem,
  CheckoutCustomer,
  OrderConfirmation,
} from '../types/store';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderComplete: () => void;
}

const INITIAL_CUSTOMER: CheckoutCustomer = {
  fullName: '',
  phone: '',
  whatsappNumber: '',
  address: '',
  city: '',
  postalCode: '',
  notes: '',
};

export function CheckoutModal({
  isOpen,
  items,
  onClose,
  onOrderComplete,
}: CheckoutModalProps) {
  const { settings, calculateShippingLive, buildWhatsAppUrl } = useStorefront();
  const [customer, setCustomer] = useState<CheckoutCustomer>(INITIAL_CUSTOMER);
  const [sameAsPhone, setSameAsPhone] = useState(false);
  const [draftOrderNumber, setDraftOrderNumber] = useState<string>(() => generateOrderNumber());
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const freeThreshold = settings.content.freeShippingThreshold ?? 25000;
  const standardFee = settings.content.standardShippingFee ?? 500;

  useEffect(() => {
    if (isOpen && !confirmation) {
      setDraftOrderNumber(generateOrderNumber());
    }
  }, [isOpen, confirmation]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmation(null);
        setCopiedMessage(false);
        setDraftOrderNumber(generateOrderNumber());
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShippingLive(subtotal);
  const total = subtotal + shipping;

  const isFormValid = Boolean(
    items.length > 0 &&
      customer.fullName.trim() &&
      customer.phone.trim() &&
      customer.whatsappNumber.trim() &&
      customer.address.trim() &&
      customer.city.trim()
  );

  const normalizedCustomer: CheckoutCustomer = useMemo(
    () => ({
      ...customer,
      whatsappNumber: customer.whatsappNumber.trim() || customer.phone.trim(),
    }),
    [customer]
  );

  const liveWhatsAppMessage = useMemo(
    () =>
      isFormValid
        ? buildWhatsAppOrderMessage(
            items,
            normalizedCustomer,
            draftOrderNumber,
            freeThreshold,
            standardFee
          )
        : '',
    [isFormValid, items, normalizedCustomer, draftOrderNumber, freeThreshold, standardFee]
  );

  const liveWhatsAppUrl = useMemo(
    () => (liveWhatsAppMessage ? buildWhatsAppUrl(liveWhatsAppMessage) : ''),
    [liveWhatsAppMessage, buildWhatsAppUrl]
  );

  if (!isOpen) return null;

  const handlePhoneChange = (value: string) => {
    setCustomer((prev) => ({
      ...prev,
      phone: value,
      whatsappNumber: sameAsPhone ? value : prev.whatsappNumber,
    }));
  };

  const handleSameAsPhoneToggle = () => {
    setSameAsPhone((prev) => {
      const next = !prev;
      if (next) {
        setCustomer((c) => ({ ...c, whatsappNumber: c.phone }));
      }
      return next;
    });
  };

  const finalizeOrderState = (deferUiTransition = false) => {
    if (!isFormValid) return;

    const result: OrderConfirmation = {
      orderNumber: draftOrderNumber,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      items: [...items],
      subtotal,
      shippingFee: shipping,
      total,
      paymentMethod: 'whatsapp-concierge',
      customer: normalizedCustomer,
      status: 'Ready to Send via WhatsApp',
      whatsappMessage: liveWhatsAppMessage,
      whatsappUrl: liveWhatsAppUrl,
    };

    const applyState = () => {
      setConfirmation(result);
      setCopiedMessage(false);
      onOrderComplete();
    };

    if (deferUiTransition) {
      window.setTimeout(applyState, 80);
    } else {
      applyState();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    finalizeOrderState(false);

    // Fallback launch if user pressed Enter inside an input rather than clicking the WhatsApp CTA link
    try {
      const link = document.createElement('a');
      link.href = liveWhatsAppUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Direct CTA remains visible on confirmation screen
    }
  };

  const handleCopyMessage = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.whatsappMessage);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleClose = () => {
    setConfirmation(null);
    setCopiedMessage(false);
    setDraftOrderNumber(generateOrderNumber());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="NovaJewels Checkout"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-white border border-[#D4D4D8] shadow-2xl max-h-[94dvh] sm:max-h-[90dvh] overflow-y-auto">
        <div className="px-4 sm:px-6 py-4 sm:py-5 bg-white text-[#0B0B0C] border-b border-[#E4E4E7] flex items-center justify-between gap-3 sticky top-0 z-10">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0B0B0C] truncate">
              {confirmation ? 'WhatsApp Order Ready' : 'Checkout & WhatsApp Order'}
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              {confirmation
                ? `Order #${confirmation.orderNumber} · ${confirmation.createdAt}`
                : 'Complete your delivery details to send your order directly via WhatsApp'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="w-10 h-10 -mr-1.5 flex items-center justify-center text-[#71717A] hover:text-[#0B0B0C] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex items-start gap-3 sm:gap-3.5 p-4 sm:p-5 bg-[#F4F4F5] border border-[#E4E4E7]">
              <CheckCircle2 className="w-6 h-6 text-[#0B0B0C] shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h3 className="font-sans text-base font-semibold text-[#0B0B0C]">
                  Order #{confirmation.orderNumber} Prepared for WhatsApp
                </h3>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  WhatsApp has been launched with your complete pre-filled NovaJewels order. Press{' '}
                  <span className="font-semibold text-[#0B0B0C]">Send</span> in WhatsApp to confirm,
                  or tap the button below if WhatsApp did not open automatically.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2 text-sm bg-white border border-[#E4E4E7] p-4 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Customer & Delivery Details
                </p>
                <p className="font-medium text-[#0B0B0C] break-words">{confirmation.customer.fullName}</p>
                <p className="text-[#52525B] tabular-nums break-words">
                  Phone: {confirmation.customer.phone}
                </p>
                <p className="text-[#52525B] tabular-nums break-words">
                  WhatsApp: {confirmation.customer.whatsappNumber}
                </p>
                <p className="text-[#52525B] pt-1 break-words">{confirmation.customer.address}</p>
                <p className="text-[#52525B] break-words">
                  {confirmation.customer.city}
                  {confirmation.customer.postalCode
                    ? `, ${confirmation.customer.postalCode}`
                    : ''}
                </p>
                {confirmation.customer.notes && (
                  <p className="text-xs text-[#71717A] pt-1 break-words">
                    Notes: {confirmation.customer.notes}
                  </p>
                )}
              </div>

              <div className="space-y-2 text-sm bg-white border border-[#E4E4E7] p-4 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Order Summary
                </p>
                <div className="space-y-2">
                  {confirmation.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.selectedSize}`}
                      className="flex justify-between gap-3 text-[#52525B]"
                    >
                      <span className="min-w-0">
                        <span className="block text-[#0B0B0C] font-medium truncate">
                          {item.name}
                        </span>
                        <span className="text-xs text-[#71717A]">
                          {item.selectedSize ? `Size/Variant: ${item.selectedSize} · ` : ''}
                          Qty {item.quantity} × {formatPrice(item.price)}
                        </span>
                      </span>
                      <span className="tabular-nums shrink-0 font-medium text-[#0B0B0C]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 border-t border-[#E4E4E7] space-y-1 text-xs">
                    <div className="flex justify-between text-[#52525B]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatPrice(confirmation.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[#52525B]">
                      <span>Delivery Charges</span>
                      <span className="tabular-nums">
                        {confirmation.shippingFee === 0
                          ? 'Complimentary'
                          : formatPrice(confirmation.shippingFee)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E4E4E7] flex justify-between font-semibold text-[#0B0B0C]">
                    <span>Total Order Amount</span>
                    <span className="tabular-nums">{formatPrice(confirmation.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Formatted WhatsApp Message Preview */}
            <div className="bg-[#FAFAFA] border border-[#E4E4E7] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Pre-Filled WhatsApp Message
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[34px] py-1.5 border border-[#D4D4D8] bg-white text-xs font-medium text-[#0B0B0C] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0"
                >
                  {copiedMessage ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-[#3F3F46] whitespace-pre-wrap break-words font-sans leading-relaxed max-h-48 overflow-y-auto bg-white border border-[#E4E4E7] p-3">
                {confirmation.whatsappMessage}
              </pre>
            </div>

            <div className="pt-4 border-t border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <a
                href={confirmation.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[46px] py-3.5 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Open WhatsApp & Send Order</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-6 min-h-[46px] py-3.5 border border-[#D4D4D8] bg-white text-[#0B0B0C] text-xs font-medium hover:bg-[#F4F4F5] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 sm:p-10 text-center space-y-4">
            <p className="font-display text-2xl font-medium text-[#0B0B0C]">
              Your shopping bag is empty
            </p>
            <p className="text-sm text-[#52525B] max-w-md mx-auto">
              Add a 925 sterling silver piece to your bag before completing checkout.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 min-h-[44px] py-3 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              Continue Browsing
            </button>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-8">
            {/* Customer & Delivery Details Form */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Customer & Delivery Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-full-name"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      Full Name <span className="text-[#0B0B0C]">*</span>
                    </label>
                    <input
                      id="checkout-full-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={customer.fullName}
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      placeholder="Ayesha Khan"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      Phone Number <span className="text-[#0B0B0C]">*</span>
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="checkout-whatsapp"
                        className="block text-xs font-medium text-[#3F3F46]"
                      >
                        WhatsApp Number <span className="text-[#0B0B0C]">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleSameAsPhoneToggle}
                        className="text-[11px] font-medium text-[#52525B] hover:text-[#0B0B0C] underline cursor-pointer py-0.5"
                      >
                        {sameAsPhone ? 'Same as phone ✓' : 'Same as phone'}
                      </button>
                    </div>
                    <input
                      id="checkout-whatsapp"
                      type="tel"
                      inputMode="tel"
                      required
                      value={customer.whatsappNumber}
                      onChange={(e) => {
                        setSameAsPhone(false);
                        setCustomer({ ...customer, whatsappNumber: e.target.value });
                      }}
                      placeholder="0300 1234567"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      Complete Delivery Address <span className="text-[#0B0B0C]">*</span>
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      autoComplete="street-address"
                      required
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      placeholder="House 14, Street 6, Gulberg III"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      City <span className="text-[#0B0B0C]">*</span>
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      placeholder="Karachi"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-postal"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      Postal Code <span className="text-[#71717A] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      autoComplete="postal-code"
                      value={customer.postalCode || ''}
                      onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                      placeholder="75500"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-medium text-[#3F3F46] mb-1"
                    >
                      Additional Order Notes{' '}
                      <span className="text-[#71717A] font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={3}
                      value={customer.notes || ''}
                      onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                      placeholder="Ring size instructions, gift note, preferred delivery time..."
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#D4D4D8] text-[#0B0B0C] placeholder:text-[#A1A1AA] focus:border-[#0B0B0C] focus:outline-none resize-y"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#F4F4F5] border border-[#E4E4E7] flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#0B0B0C] mt-0.5 shrink-0" />
                <p className="text-xs text-[#52525B] leading-relaxed">
                  Clicking <span className="font-medium text-[#0B0B0C]">Place Order via WhatsApp</span>{' '}
                  opens NovaJewels WhatsApp directly with your complete order message so you only
                  need to press <span className="font-medium text-[#0B0B0C]">Send</span>.
                </p>
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="lg:col-span-5 bg-[#F4F4F5] border border-[#E4E4E7] p-4 sm:p-5 flex flex-col justify-between gap-5 sm:gap-6 h-fit">
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Order Summary
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.selectedSize}`}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#0B0B0C] truncate">{item.name}</p>
                        <p className="text-xs text-[#71717A]">
                          {item.selectedSize} · Qty {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <span className="tabular-nums font-medium text-[#0B0B0C] shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#D4D4D8] space-y-2 text-sm">
                  <div className="flex justify-between text-[#52525B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#52525B]">
                    <span>Delivery Charges</span>
                    <span className="tabular-nums">
                      {shipping === 0 ? 'Complimentary' : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#D4D4D8] flex justify-between font-semibold text-[#0B0B0C]">
                    <span>Total</span>
                    <span className="text-base tabular-nums">{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {isFormValid ? (
                  <a
                    href={liveWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => finalizeOrderState(true)}
                    className="w-full min-h-[46px] py-3.5 px-4 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer text-center"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Place Order via WhatsApp ({formatPrice(total)})</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ) : (
                  <button
                    type="submit"
                    className="w-full min-h-[46px] py-3.5 px-4 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer text-center"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Place Order via WhatsApp ({formatPrice(total)})</span>
                  </button>
                )}
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A] text-center">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>925 Sterling Silver Authenticity Guaranteed</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
