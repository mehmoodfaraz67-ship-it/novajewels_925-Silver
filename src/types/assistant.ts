import type { CartItem, CategorySlug, PageRoute } from './store.ts';

export type AssistantAction =
  | {
      type: 'add_to_cart';
      productId: string;
      selectedSize: string;
      quantity: number;
    }
  | {
      type: 'update_cart_item';
      productId: string;
      selectedSize?: string;
      quantity: number;
    }
  | {
      type: 'remove_from_cart';
      productId: string;
      selectedSize?: string;
    }
  | {
      type: 'navigate';
      route: PageRoute;
    }
  | {
      type: 'open_cart';
    }
  | {
      type: 'open_checkout';
    }
  | {
      type: 'open_whatsapp';
      message?: string;
    };

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  productIds?: string[];
  comparisonIds?: string[];
  actionsApplied?: string[];
  suggestedPrompts?: string[];
  whatsappUrl?: string;
  createdAt: number;
  isError?: boolean;
  failedPrompt?: string;
}

export interface AssistantRequestPayload {
  message: string;
  history: Array<{
    role: 'user' | 'assistant';
    text: string;
  }>;
  context: {
    currentRoute: PageRoute;
    cartItems: CartItem[];
    wishlistIds: string[];
    activeCategory?: CategorySlug | 'all';
  };
}

export interface AssistantResponsePayload {
  reply: string;
  productIds: string[];
  comparisonIds: string[];
  actions: AssistantAction[];
  suggestedPrompts: string[];
  whatsappUrl?: string;
}
