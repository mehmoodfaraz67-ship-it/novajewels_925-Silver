import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { getProductById } from '../data/products';
import {
  DEFAULT_SUGGESTED_PROMPTS,
  loadStoredAssistantHistory,
  saveStoredAssistantHistory,
  sendAssistantMessage,
  WELCOME_MESSAGE,
} from '../services/assistantService';
import {
  calculateShipping,
  formatPrice,
} from '../services/commerceService';
import { AssistantAction, AssistantChatMessage } from '../types/assistant';
import { CartItem, PageRoute, Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface ShoppingAssistantProps {
  currentRoute: PageRoute;
  cartItems: CartItem[];
  wishlistIds: string[];
  isOverlayOpen: boolean;
  onAddToCart: (product: Product, selectedSize: string, quantity?: number) => void;
  onSetCartQuantity: (productId: string, selectedSize: string, quantity: number) => void;
  onRemoveItem: (productId: string, selectedSize: string) => void;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
  onOpenCheckout: (force?: boolean) => void;
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0B0B0C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-2" />;
    }
    if (/^\|[\s|:-]+\|$/.test(trimmed)) {
      return null;
    }
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      return (
        <p key={idx} className="text-xs leading-relaxed text-[#3F3F46]">
          {renderInlineBold(cells.join(' · '))}
        </p>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
      const content = trimmed.replace(/^[-*•]\s+/, '');
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="text-[#71717A] select-none mt-[2px]">•</span>
          <span className="flex-1 min-w-0">{renderInlineBold(content)}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="leading-relaxed">
        {renderInlineBold(line)}
      </p>
    );
  });
}

export function ShoppingAssistant({
  currentRoute,
  cartItems,
  wishlistIds,
  isOverlayOpen,
  onAddToCart,
  onSetCartQuantity,
  onRemoveItem,
  onNavigate,
  onOpenCart,
  onOpenCheckout,
}: ShoppingAssistantProps) {
  const [panelState, setPanelState] = useState<'closed' | 'minimized' | 'open'>('closed');
  const [isRadialOpen, setIsRadialOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantChatMessage[]>(() =>
    loadStoredAssistantHistory()
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const radialMenuRef = useRef<HTMLDivElement | null>(null);
  const lastPointerTypeRef = useRef<string>('mouse');

  useEffect(() => {
    saveStoredAssistantHistory(messages);
  }, [messages]);

  useEffect(() => {
    if (panelState === 'open') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, panelState]);

  useEffect(() => {
    if (panelState !== 'open') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanelState('minimized');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [panelState]);

  useEffect(() => {
    if (!isRadialOpen || panelState !== 'closed') return;
    const handleOutsideClick = (e: PointerEvent) => {
      if (radialMenuRef.current && !radialMenuRef.current.contains(e.target as Node)) {
        setIsRadialOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRadialOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isRadialOpen, panelState]);

  const cartSummary = useMemo(() => {
    const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = calculateShipping(subtotal);
    return {
      count,
      subtotal,
      total: subtotal + shipping,
    };
  }, [cartItems]);

  const executeActions = (actions: AssistantAction[]): string[] => {
    const labels: string[] = [];
    let addedInBatch = false;

    for (const action of actions) {
      switch (action.type) {
        case 'add_to_cart': {
          const prod = getProductById(action.productId);
          if (prod) {
            onAddToCart(prod, action.selectedSize, action.quantity);
            addedInBatch = true;
            labels.push(
              `Added ${action.quantity} × ${prod.name} (${action.selectedSize}) to Bag`
            );
          }
          break;
        }
        case 'update_cart_item': {
          const existing =
            cartItems.find(
              (i) =>
                i.productId === action.productId &&
                (!action.selectedSize || i.selectedSize === action.selectedSize)
            ) || cartItems.find((i) => i.productId === action.productId);
          if (existing) {
            onSetCartQuantity(existing.productId, existing.selectedSize, action.quantity);
            labels.push(
              action.quantity <= 0
                ? `Removed ${existing.name} from Bag`
                : `Updated ${existing.name} quantity to ${action.quantity}`
            );
          }
          break;
        }
        case 'remove_from_cart': {
          const existing =
            cartItems.find(
              (i) =>
                i.productId === action.productId &&
                (!action.selectedSize || i.selectedSize === action.selectedSize)
            ) || cartItems.find((i) => i.productId === action.productId);
          if (existing) {
            onRemoveItem(existing.productId, existing.selectedSize);
            labels.push(`Removed ${existing.name} from Bag`);
          }
          break;
        }
        case 'navigate': {
          onNavigate(action.route);
          labels.push(
            action.route.page === 'shop'
              ? `Opened Collections`
              : action.route.page === 'product'
              ? `Opened Piece Details`
              : `Navigated to ${action.route.page}`
          );
          break;
        }
        case 'open_cart': {
          setPanelState('minimized');
          onOpenCart();
          labels.push('Opened Shopping Bag');
          break;
        }
        case 'open_checkout': {
          setPanelState('minimized');
          onOpenCheckout(addedInBatch);
          labels.push('Opened Checkout');
          break;
        }
        case 'open_whatsapp': {
          labels.push('Prepared WhatsApp Concierge link');
          break;
        }
      }
    }

    return labels;
  };

  const handleSend = async (rawText?: string, retryErrorMsgId?: string) => {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || isLoading) return;

    let baseMessages = messages;
    if (retryErrorMsgId) {
      baseMessages = messages.filter((m) => m.id !== retryErrorMsgId);
    }

    const lastMsg = baseMessages[baseMessages.length - 1];
    const shouldAppendUser = !(retryErrorMsgId && lastMsg?.role === 'user' && lastMsg.text === trimmed);

    const nextMessages = shouldAppendUser
      ? [
          ...baseMessages,
          {
            id: `user-${Date.now()}`,
            role: 'user' as const,
            text: trimmed,
            createdAt: Date.now(),
          },
        ]
      : baseMessages;

    setMessages(nextMessages);
    if (!rawText) {
      setInput('');
    }
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const historyForApi = nextMessages
        .filter((m) => !m.isError && m.id !== WELCOME_MESSAGE.id)
        .slice(0, -1)
        .slice(-6)
        .map((m) => ({
          role: m.role,
          text: m.text.length > 450 ? `${m.text.slice(0, 447)}...` : m.text,
        }));

      const res = await sendAssistantMessage(
        {
          message: trimmed,
          history: historyForApi,
          context: {
            currentRoute,
            cartItems,
            wishlistIds,
            activeCategory: currentRoute.page === 'shop' ? currentRoute.category : undefined,
          },
        },
        controller.signal
      );

      const appliedLabels = executeActions(res.actions || []);

      const assistantMsg: AssistantChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        productIds: res.productIds,
        comparisonIds: res.comparisonIds,
        actionsApplied: appliedLabels,
        suggestedPrompts: res.suggestedPrompts,
        whatsappUrl: res.whatsappUrl,
        createdAt: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      const errMessage =
        err instanceof Error
          ? err.message
          : 'Unable to reach the NovaJewels AI Assistant right now.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errMessage,
          isError: true,
          failedPrompt: trimmed,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setMessages([{ ...WELCOME_MESSAGE, createdAt: Date.now() }]);
  };

  const handleInlineAddToCart = (product: Product) => {
    const size = selectedSizes[product.id] || product.sizes[0] || 'Standard';
    onAddToCart(product, size, 1);
    const key = `${product.id}-${size}`;
    setJustAddedKey(key);
    window.setTimeout(() => setJustAddedKey((curr) => (curr === key ? null : curr)), 1600);
  };

  const openAssistantPanel = (starterQuery?: string) => {
    setIsRadialOpen(false);
    setPanelState('open');
    window.setTimeout(() => inputRef.current?.focus(), 140);
    if (starterQuery) {
      handleSend(starterQuery);
    }
  };

  if (isOverlayOpen) {
    return null;
  }

  return (
    <>
      {/* Spring Radial Menu Launcher (Elastic Out on Open · Expo In on Close) */}
      {panelState === 'closed' && (
        <div
          ref={radialMenuRef}
          onPointerEnter={(e) => {
            lastPointerTypeRef.current = e.pointerType;
            if (e.pointerType === 'mouse') {
              setIsRadialOpen(true);
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') {
              setIsRadialOpen(false);
            }
          }}
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-end justify-end ${
            isRadialOpen ? 'w-44 h-44' : 'w-14 h-14'
          }`}
        >
          {/* Radial Node 1 (180° Left): WhatsApp Concierge */}
          <a
            href="https://api.whatsapp.com/send?phone=923182391065"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsRadialOpen(false)}
            aria-label="WhatsApp Concierge"
            title="WhatsApp Concierge"
            tabIndex={isRadialOpen ? 0 : -1}
            className={`group absolute right-[6px] bottom-[6px] w-11 h-11 rounded-full bg-[#18181A] text-white border border-[#3F3F46] shadow-[0_8px_20px_rgba(0,0,0,0.35)] flex items-center justify-center hover:bg-white hover:text-[#0B0B0C] hover:border-white transform-gpu ${
              isRadialOpen
                ? '-translate-x-[112px] translate-y-0 scale-100 opacity-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] delay-0'
                : 'translate-x-0 translate-y-0 scale-0 opacity-0 pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.7,0,0.84,0)] delay-[90ms]'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#0B0B0C] text-white text-[10px] font-medium tracking-wide whitespace-nowrap border border-[#3F3F46]">
              WhatsApp
            </span>
          </a>

          {/* Radial Node 2 (150° Lower-Arc): Shopping Bag */}
          <button
            type="button"
            onClick={() => {
              setIsRadialOpen(false);
              onOpenCart();
            }}
            aria-label="Open Shopping Bag"
            title="Shopping Bag"
            tabIndex={isRadialOpen ? 0 : -1}
            className={`group absolute right-[6px] bottom-[6px] w-11 h-11 rounded-full bg-[#18181A] text-white border border-[#3F3F46] shadow-[0_8px_20px_rgba(0,0,0,0.35)] flex items-center justify-center hover:bg-white hover:text-[#0B0B0C] hover:border-white cursor-pointer transform-gpu ${
              isRadialOpen
                ? '-translate-x-[97px] -translate-y-[56px] scale-100 opacity-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] delay-[45ms]'
                : 'translate-x-0 translate-y-0 scale-0 opacity-0 pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.7,0,0.84,0)] delay-[60ms]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartSummary.count > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white text-[#0B0B0C] text-[9px] font-bold flex items-center justify-center tabular-nums border border-[#0B0B0C]">
                {cartSummary.count}
              </span>
            )}
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#0B0B0C] text-white text-[10px] font-medium tracking-wide whitespace-nowrap border border-[#3F3F46]">
              Bag ({cartSummary.count})
            </span>
          </button>

          {/* Radial Node 3 (120° Upper-Arc): Search / Best Sellers */}
          <button
            type="button"
            onClick={() => openAssistantPanel('What are your best sellers?')}
            aria-label="Search Best Sellers with AI"
            title="Search Best Sellers"
            tabIndex={isRadialOpen ? 0 : -1}
            className={`group absolute right-[6px] bottom-[6px] w-11 h-11 rounded-full bg-[#18181A] text-white border border-[#3F3F46] shadow-[0_8px_20px_rgba(0,0,0,0.35)] flex items-center justify-center hover:bg-white hover:text-[#0B0B0C] hover:border-white cursor-pointer transform-gpu ${
              isRadialOpen
                ? '-translate-x-[56px] -translate-y-[97px] scale-100 opacity-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] delay-[90ms]'
                : 'translate-x-0 translate-y-0 scale-0 opacity-0 pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.7,0,0.84,0)] delay-[30ms]'
            }`}
          >
            <Search className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#0B0B0C] text-white text-[10px] font-medium tracking-wide whitespace-nowrap border border-[#3F3F46]">
              Best Sellers
            </span>
          </button>

          {/* Radial Node 4 (90° Top): Open AI Shopping Assistant Chat */}
          <button
            type="button"
            onClick={() => openAssistantPanel()}
            aria-label="Open AI Stylist Chat"
            title="AI Stylist Chat"
            tabIndex={isRadialOpen ? 0 : -1}
            className={`group absolute right-[6px] bottom-[6px] w-11 h-11 rounded-full bg-white text-[#0B0B0C] border border-[#D4D4D8] shadow-[0_8px_20px_rgba(0,0,0,0.35)] flex items-center justify-center hover:bg-[#E4E4E7] cursor-pointer transform-gpu ${
              isRadialOpen
                ? 'translate-x-0 -translate-y-[112px] scale-100 opacity-100 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] delay-[135ms]'
                : 'translate-x-0 translate-y-0 scale-0 opacity-0 pointer-events-none transition-all duration-200 ease-[cubic-bezier(0.7,0,0.84,0)] delay-0'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute right-13 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-[#0B0B0C] text-white text-[10px] font-medium tracking-wide whitespace-nowrap border border-[#3F3F46]">
              AI Chat
            </span>
          </button>

          {/* Main Circular Radial Launcher Button */}
          <button
            type="button"
            onPointerDown={(e) => {
              lastPointerTypeRef.current = e.pointerType;
            }}
            onClick={() => {
              if (lastPointerTypeRef.current === 'mouse') {
                openAssistantPanel();
              } else {
                setIsRadialOpen((prev) => !prev);
              }
            }}
            aria-expanded={isRadialOpen}
            aria-label={
              isRadialOpen
                ? 'Close NovaJewels AI radial menu'
                : 'Open NovaJewels AI Shopping Assistant'
            }
            className="relative z-10 w-14 h-14 rounded-full bg-[#0B0B0C] text-white border border-white/30 shadow-[0_14px_34px_rgba(11,11,12,0.45)] flex items-center justify-center hover:bg-[#18181A] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            {isRadialOpen ? (
              <Plus className="w-5 h-5 rotate-45 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]" />
            ) : (
              <Sparkles className="w-5 h-5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]" />
            )}

            {cartSummary.count > 0 && !isRadialOpen && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-white text-[#0B0B0C] text-[10px] font-bold flex items-center justify-center tabular-nums border border-[#0B0B0C]">
                {cartSummary.count}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Minimized Floating Bar */}
      {panelState === 'minimized' && (
        <div
          role="region"
          aria-label="Minimized AI Shopping Assistant"
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 sm:w-[340px] z-40 bg-[#0B0B0C] text-white border border-[#3F3F46] shadow-2xl px-4 py-3 flex items-center justify-between gap-3 transition-all duration-200"
        >
          <button
            type="button"
            onClick={() => setPanelState('open')}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-white shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider uppercase truncate">
                NovaJewels AI Assistant
              </p>
              <p className="text-[11px] text-[#A1A1AA] truncate">
                {isLoading ? 'Thinking...' : 'Tap to resume your shopping chat'}
              </p>
            </div>
          </button>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setPanelState('open')}
              aria-label="Expand shopping assistant"
              className="w-9 h-9 flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPanelState('closed')}
              aria-label="Close shopping assistant"
              className="w-9 h-9 flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Expanded Responsive Popup Chat Window */}
      {panelState === 'open' && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="NovaJewels AI Shopping Assistant"
          className="fixed inset-x-2.5 bottom-2.5 top-[4.25rem] sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[400px] lg:w-[430px] sm:h-[min(640px,calc(100dvh-6rem))] z-40 bg-white border border-[#D4D4D8] shadow-[0_24px_60px_rgba(11,11,12,0.22)] flex flex-col overflow-hidden origin-bottom-right animate-assistant-spring"
        >
          {/* Obsidian Header Bar */}
          <div className="px-4 py-3.5 bg-[#0B0B0C] text-white border-b border-[#27272A] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 bg-white text-[#0B0B0C] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-medium text-white leading-none truncate">
                  NovaJewels Stylist AI
                </h2>
                <p className="text-[11px] text-[#A1A1AA] mt-1 truncate">
                  925 Sterling Silver · Search, Bag &amp; Checkout
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Start new conversation"
                title="New conversation"
                className="w-9 h-9 flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPanelState('minimized')}
                aria-label="Minimize shopping assistant"
                title="Minimize"
                className="w-9 h-9 flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPanelState('closed')}
                aria-label="Close shopping assistant"
                title="Close"
                className="w-9 h-9 flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Message Thread */}
          <div className="flex-1 overflow-y-auto bg-[#FAFAFA] px-3.5 sm:px-4 py-4 space-y-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const inlineProducts = (msg.productIds || [])
                .map((id) => getProductById(id))
                .filter((p): p is Product => Boolean(p));
              const comparedProducts = (msg.comparisonIds || [])
                .map((id) => getProductById(id))
                .filter((p): p is Product => Boolean(p));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2.5 ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  {/* Bubble */}
                  <div
                    className={`max-w-[92%] px-3.5 py-2.5 text-[13px] sm:text-sm space-y-1.5 ${
                      isUser
                        ? 'bg-[#0B0B0C] text-white'
                        : msg.isError
                        ? 'bg-[#FEF2F2] text-[#7F1D1D] border border-[#FECACA]'
                        : 'bg-white text-[#27272A] border border-[#E4E4E7]'
                    }`}
                  >
                    {msg.isError ? (
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#991B1B]" />
                        <div className="space-y-2 min-w-0">
                          <p className="leading-relaxed break-words">{msg.text}</p>
                          {msg.failedPrompt && (
                            <button
                              type="button"
                              onClick={() => handleSend(msg.failedPrompt, msg.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0B0C] text-white text-xs font-medium cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : isUser ? (
                      <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                    ) : (
                      <div className="space-y-1 break-words">
                        {renderFormattedText(msg.text)}
                      </div>
                    )}
                  </div>

                  {/* Action Confirmation Chips */}
                  {!isUser && msg.actionsApplied && msg.actionsApplied.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[95%]">
                      {msg.actionsApplied.map((label, idx) => (
                        <span
                          key={`${msg.id}-act-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F4F4F5] border border-[#D4D4D8] text-[11px] font-medium text-[#0B0B0C]"
                        >
                          <Check className="w-3 h-3 shrink-0" />
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Direct WhatsApp Concierge Link if triggered */}
                  {!isUser && msg.whatsappUrl && (
                    <a
                      href={msg.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0B0B0C] text-white text-xs font-medium hover:bg-[#27272A] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Open NovaJewels WhatsApp</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {/* Side-by-Side Comparison Matrix */}
                  {!isUser && comparedProducts.length >= 2 && (
                    <div className="w-full bg-white border border-[#E4E4E7] overflow-x-auto">
                      <div className="px-3 py-2 bg-[#F4F4F5] border-b border-[#E4E4E7] text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                        925 Piece Comparison
                      </div>
                      <table className="w-full text-left text-[11px] border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4E4E7]">
                            <th className="p-2 text-[#71717A] font-medium">Spec</th>
                            {comparedProducts.map((cp) => (
                              <th key={cp.id} className="p-2 font-semibold text-[#0B0B0C]">
                                {cp.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F4F5]">
                          <tr>
                            <td className="p-2 text-[#71717A]">Price</td>
                            {comparedProducts.map((cp) => (
                              <td key={cp.id} className="p-2 font-semibold tabular-nums text-[#0B0B0C]">
                                {formatPrice(cp.price)}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="p-2 text-[#71717A]">Weight</td>
                            {comparedProducts.map((cp) => (
                              <td key={cp.id} className="p-2 text-[#3F3F46] tabular-nums">
                                {cp.specs.weightGrams}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="p-2 text-[#71717A]">Stone</td>
                            {comparedProducts.map((cp) => (
                              <td key={cp.id} className="p-2 text-[#3F3F46]">
                                {cp.specs.gemstone}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="p-2 text-[#71717A]">Sizes</td>
                            {comparedProducts.map((cp) => (
                              <td key={cp.id} className="p-2 text-[#3F3F46]">
                                {cp.sizes.join(', ')}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Interactive Real Product Recommendation Cards */}
                  {!isUser && inlineProducts.length > 0 && (
                    <div className="w-full space-y-2">
                      {inlineProducts.slice(0, 6).map((prod) => {
                        const activeSize =
                          selectedSizes[prod.id] || prod.sizes[0] || 'Standard';
                        const addedKey = `${prod.id}-${activeSize}`;
                        const isAdded = justAddedKey === addedKey;

                        return (
                          <div
                            key={prod.id}
                            className="bg-white border border-[#E4E4E7] p-2.5 flex gap-3 items-start"
                          >
                            <button
                              type="button"
                              onClick={() => onNavigate({ page: 'product', productId: prod.id })}
                              className="w-16 aspect-[4/3] bg-[#F4F4F5] border border-[#E4E4E7] shrink-0 overflow-hidden cursor-pointer"
                              aria-label={`View ${prod.name}`}
                            >
                              <SafeImage
                                src={prod.image}
                                alt={prod.name}
                                loading="eager"
                                className="w-full h-full"
                                fallbackTitle={prod.name}
                              />
                            </button>

                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onNavigate({ page: 'product', productId: prod.id })
                                  }
                                  className="text-left text-xs font-semibold text-[#0B0B0C] hover:underline leading-snug cursor-pointer"
                                >
                                  {prod.name}
                                </button>
                                <span className="text-[10px] font-medium text-[#52525B] shrink-0">
                                  {prod.inStock ? 'In Stock' : 'Order'}
                                </span>
                              </div>

                              <div className="flex items-baseline gap-2 tabular-nums">
                                <span className="text-xs font-semibold text-[#0B0B0C]">
                                  {formatPrice(prod.price)}
                                </span>
                                {prod.compareAtPrice && (
                                  <span className="text-[11px] text-[#A1A1AA] line-through">
                                    {formatPrice(prod.compareAtPrice)}
                                  </span>
                                )}
                                <span className="text-[10px] text-[#71717A] truncate">
                                  · {prod.specs.weightGrams}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                {prod.sizes.length > 1 && (
                                  <select
                                    aria-label={`Select size for ${prod.name}`}
                                    value={activeSize}
                                    onChange={(e) =>
                                      setSelectedSizes((prev) => ({
                                        ...prev,
                                        [prod.id]: e.target.value,
                                      }))
                                    }
                                    className="px-2 py-1 text-[11px] bg-[#F4F4F5] border border-[#D4D4D8] text-[#0B0B0C] focus:border-[#0B0B0C] focus:outline-none max-w-[120px]"
                                  >
                                    {prod.sizes.map((s) => (
                                      <option key={s} value={s}>
                                        {prod.sizeLabel.includes('Ring') ? `Size ${s}` : s}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleInlineAddToCart(prod)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                    isAdded
                                      ? 'bg-[#27272A] text-white'
                                      : 'bg-[#0B0B0C] text-white hover:bg-[#27272A]'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingBag className="w-3 h-3" />
                                      <span>Add</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    onNavigate({ page: 'product', productId: prod.id })
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 border border-[#D4D4D8] text-[11px] font-medium text-[#3F3F46] hover:border-[#0B0B0C] hover:text-[#0B0B0C] transition-colors cursor-pointer"
                                >
                                  <span>Details</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Suggested Follow-up Chips on Latest Assistant Message */}
                  {!isUser &&
                    msg.id === messages[messages.length - 1]?.id &&
                    !isLoading &&
                    (msg.suggestedPrompts?.length || DEFAULT_SUGGESTED_PROMPTS.length) > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(msg.suggestedPrompts || DEFAULT_SUGGESTED_PROMPTS).map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => handleSend(prompt)}
                            className="text-left px-2.5 py-1.5 bg-white border border-[#D4D4D8] text-[11px] font-medium text-[#3F3F46] hover:border-[#0B0B0C] hover:text-[#0B0B0C] transition-colors cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 bg-white border border-[#E4E4E7] flex items-center gap-2 text-xs text-[#71717A]">
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#0B0B0C] animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[#0B0B0C] animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 bg-[#0B0B0C] animate-bounce" />
                  </span>
                  <span>Checking NovaJewels 925 catalog...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Live Cart Status Strip */}
          {cartSummary.count > 0 && (
            <div className="px-3.5 sm:px-4 py-2 bg-[#F4F4F5] border-t border-[#E4E4E7] flex items-center justify-between gap-2 text-xs shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-3.5 h-3.5 text-[#0B0B0C] shrink-0" />
                <span className="font-medium text-[#0B0B0C] truncate tabular-nums">
                  {cartSummary.count} in bag · {formatPrice(cartSummary.total)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setPanelState('minimized');
                    onOpenCart();
                  }}
                  className="px-2.5 py-1 border border-[#D4D4D8] bg-white text-[11px] font-medium text-[#0B0B0C] hover:border-[#0B0B0C] cursor-pointer"
                >
                  Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanelState('minimized');
                    onOpenCheckout();
                  }}
                  className="px-2.5 py-1 bg-[#0B0B0C] text-white text-[11px] font-medium hover:bg-[#27272A] cursor-pointer"
                >
                  Checkout
                </button>
              </div>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-[#E4E4E7] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about 925 rings, sizes, prices, checkout..."
              aria-label="Message NovaJewels AI Shopping Assistant"
              disabled={isLoading}
              className="flex-1 min-w-0 px-3 py-2.5 text-base sm:text-sm bg-[#F4F4F5] border border-[#E4E4E7] text-[#0B0B0C] placeholder:text-[#71717A] focus:border-[#0B0B0C] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="w-11 h-11 bg-[#0B0B0C] text-white flex items-center justify-center hover:bg-[#27272A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
