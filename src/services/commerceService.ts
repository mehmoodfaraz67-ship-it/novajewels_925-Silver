import { CartItem, CheckoutCustomer, OrderConfirmation, PaymentMethod } from '../types/store';

// Configurable NovaJewels official WhatsApp Business number (international digits only, e.g. 923182391065).
// Update VITE_NOVAJEWELS_WHATSAPP_NUMBER or change the fallback value below.
const RAW_WHATSAPP_NUMBER =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_NOVAJEWELS_WHATSAPP_NUMBER || '923182391065';

function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export const WHATSAPP_NUMBER = normalizeWhatsAppNumber(RAW_WHATSAPP_NUMBER);
export const STORE_WHATSAPP_DISPLAY = '0318-2391065';
export const STORE_EMAIL = 'novajewels925@gmail.com';
export const STORE_PHONE = '0318-2391065 (+92 318 2391065)';
export const FREE_SHIPPING_THRESHOLD = 25000;
export const STANDARD_SHIPPING_FEE = 500;

const CART_STORAGE_KEY = 'novajewels_cart_pkr_v1';
const WISHLIST_STORAGE_KEY = 'novajewels_wishlist_v1';

export function formatPrice(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
}

export function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage quota or private browsing ignore
  }
}

export function loadStoredWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredWishlist(ids: string[]): void {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage quota or private browsing ignore
  }
}

export function calculateShipping(
  subtotal: number,
  freeThreshold = FREE_SHIPPING_THRESHOLD,
  standardFee = STANDARD_SHIPPING_FEE
): number {
  if (subtotal === 0) return 0;
  return subtotal >= freeThreshold ? 0 : standardFee;
}

export function buildWhatsAppConciergeUrl(
  message: string,
  whatsappNumberOverride?: string
): string {
  const target = whatsappNumberOverride
    ? normalizeWhatsAppNumber(whatsappNumberOverride)
    : WHATSAPP_NUMBER;
  return `https://api.whatsapp.com/send?phone=${target}&text=${encodeURIComponent(message)}`;
}

export function generateOrderNumber(): string {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return `NJ-${randomCode}`;
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  customer?: Partial<CheckoutCustomer>,
  orderNumber?: string,
  freeThreshold = FREE_SHIPPING_THRESHOLD,
  standardFee = STANDARD_SHIPPING_FEE
): string {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal, freeThreshold, standardFee);
  const total = subtotal + shipping;
  const resolvedOrderNo = orderNumber || generateOrderNumber();

  const itemLines = items
    .map((item, idx) => {
      const unitPrice = formatPrice(item.price);
      const lineTotal = formatPrice(item.price * item.quantity);
      const variantLine = item.selectedSize ? `\nVariant / Size: ${item.selectedSize}` : '';
      const lineSubtotal =
        item.quantity > 1 ? `\nLine Total: ${lineTotal}` : '';
      return `${idx + 1}. ${item.name} (${item.sku})${variantLine}\nQuantity: ${item.quantity}\nPrice: ${unitPrice}${lineSubtotal}`;
    })
    .join('\n\n');

  const deliveryChargeText =
    shipping === 0 ? 'Complimentary (PKR 0)' : formatPrice(shipping);

  if (!customer?.fullName) {
    return `*NEW NOVAJEWELS ORDER INQUIRY*\n\n*Order Details*\n${itemLines}\n\nSubtotal: ${formatPrice(
      subtotal
    )}\nDelivery Charges: ${deliveryChargeText}\n*Total: ${formatPrice(
      total
    )}*\n\nThank you for shopping with *NovaJewels – 925 Sterling Silver*.`;
  }

  const postalText = customer.postalCode?.trim() || 'Not provided';
  const notesText = customer.notes?.trim() || 'None';

  return `*NEW NOVAJEWELS ORDER*

Order No: #${resolvedOrderNo}

*Customer Details*
Name: ${customer.fullName.trim()}
Phone: ${customer.phone?.trim() || '-'}
WhatsApp: ${customer.whatsappNumber?.trim() || customer.phone?.trim() || '-'}

*Delivery Details*
Address: ${customer.address?.trim() || '-'}
City: ${customer.city?.trim() || '-'}
Postal Code: ${postalText}

*Order Details*
${itemLines}

Subtotal: ${formatPrice(subtotal)}
Delivery Charges: ${deliveryChargeText}
*Total: ${formatPrice(total)}*

Customer Notes: ${notesText}

Thank you for shopping with *NovaJewels – 925 Sterling Silver*.`;
}

export function buildWhatsAppOrderUrl(
  items: CartItem[],
  customer?: Partial<CheckoutCustomer>,
  orderNumber?: string,
  whatsappNumberOverride?: string,
  freeThreshold = FREE_SHIPPING_THRESHOLD,
  standardFee = STANDARD_SHIPPING_FEE
): string {
  return buildWhatsAppConciergeUrl(
    buildWhatsAppOrderMessage(items, customer, orderNumber, freeThreshold, standardFee),
    whatsappNumberOverride
  );
}

/**
 * Generates an order reference and pre-filled WhatsApp Business dispatch payload.
 */
export function submitOrderDraft(
  items: CartItem[],
  customer: CheckoutCustomer,
  paymentMethod: PaymentMethod = 'whatsapp-concierge',
  options?: {
    whatsappNumber?: string;
    freeShippingThreshold?: number;
    standardShippingFee?: number;
  }
): OrderConfirmation {
  const freeThreshold = options?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;
  const standardFee = options?.standardShippingFee ?? STANDARD_SHIPPING_FEE;
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShipping(subtotal, freeThreshold, standardFee);
  const total = subtotal + shippingFee;
  const orderNumber = generateOrderNumber();
  const whatsappMessage = buildWhatsAppOrderMessage(
    items,
    customer,
    orderNumber,
    freeThreshold,
    standardFee
  );
  const whatsappUrl = buildWhatsAppConciergeUrl(whatsappMessage, options?.whatsappNumber);

  return {
    orderNumber,
    createdAt: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    items: [...items],
    subtotal,
    shippingFee,
    total,
    paymentMethod,
    customer,
    status: 'Ready to Send via WhatsApp',
    whatsappMessage,
    whatsappUrl,
  };
}
