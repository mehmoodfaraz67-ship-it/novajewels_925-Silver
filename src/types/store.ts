export type CategorySlug =
  | 'rings'
  | 'necklaces'
  | 'bracelets'
  | 'earrings'
  | 'ear-studs'
  | 'jewelry-sets'
  | (string & {});

export type PageRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: CategorySlug | 'all' }
  | { page: 'product'; productId: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'wishlist' };

export interface CategoryInfo {
  id?: number;
  slug: CategorySlug;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  image: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface ProductView {
  id: string;
  label: string;
  image: string;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  zoomScale?: number;
}

export interface SilverSpecifications {
  purity: string;
  plating: string;
  weightGrams: string;
  gemstone: string;
  dimensions: string;
  availableSizes?: string;
  hallmark: string;
  careNote: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  genderCollection?: 'Men' | 'Women' | 'Unisex' | string;
  price: number;
  regularPrice?: number;
  salePrice?: number | null;
  compareAtPrice?: number;
  discountPercent?: number;
  stockQuantity?: number;
  shortTag?: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  inStock: boolean;
  status?: 'active' | 'draft' | 'archived';
  stoneType?: string;
  material?: string;
  description: string;
  craftDetails: string[];
  sizes: string[];
  sizeLabel: string;
  image: string;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  views: ProductView[];
  specs: SilverSpecifications;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  categoryLabel: string;
  price: number;
  image: string;
  selectedSize: string;
  quantity: number;
}

export type PaymentMethod = 'card-gateway' | 'cod' | 'whatsapp-concierge';

export interface CheckoutCustomer {
  fullName: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  city: string;
  postalCode?: string;
  email?: string;
  country?: string;
  notes?: string;
}

export interface OrderConfirmation {
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  customer: CheckoutCustomer;
  status: string;
  whatsappMessage: string;
  whatsappUrl: string;
}
