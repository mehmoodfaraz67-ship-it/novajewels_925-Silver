import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  ShoppingBag,
} from 'lucide-react';
import { formatPrice } from '../services/commerceService';
import { Product } from '../types/store';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(Flip);

interface ProductCardSliderProps {
  products: Product[];
  wishlistIds: string[];
  onSelectProduct: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

interface StackMetrics {
  stepX: number;
  stepY: number;
  peelX: number;
  peelY: number;
}

function getStackMetrics(containerWidth: number): StackMetrics {
  if (containerWidth >= 1024) {
    return { stepX: 18, stepY: 14, peelX: 76, peelY: 18 };
  }
  if (containerWidth >= 640) {
    return { stepX: 14, stepY: 11, peelX: 56, peelY: 14 };
  }
  return { stepX: 10, stepY: 8, peelX: 38, peelY: 10 };
}

function getStackDepth(index: number, active: number, total: number): number {
  return (((index - active) % total) + total) % total;
}

function getStackSlot(
  depth: number,
  total: number,
  metrics: StackMetrics
) {
  const visibleBackCount = Math.min(total - 1, 4);
  const clampedDepth = Math.min(depth, visibleBackCount);

  // Center the diagonal stack visually within the stage
  const x =
    clampedDepth * metrics.stepX - visibleBackCount * metrics.stepX * 0.5;
  const y =
    -clampedDepth * metrics.stepY + visibleBackCount * metrics.stepY * 0.5;
  const scale = 1 - clampedDepth * 0.014;
  const zIndex = total + 10 - depth;
  const opacity = depth <= visibleBackCount ? 1 : 0;

  return {
    x,
    y,
    scale,
    rotation: 0,
    opacity,
    zIndex,
  };
}

export function ProductCardSlider({
  products,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardSliderProps) {
  const total = products.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const prevActiveRef = useRef(0);
  const lastDirRef = useRef<1 | -1>(1);
  const isAnimatingRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const manualPauseTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const pointerDownXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const pauseBrieflyForManual = useCallback(() => {
    setIsManualPaused(true);
    if (manualPauseTimerRef.current !== null) {
      window.clearTimeout(manualPauseTimerRef.current);
    }
    manualPauseTimerRef.current = window.setTimeout(() => {
      setIsManualPaused(false);
      manualPauseTimerRef.current = null;
    }, 6000);
  }, []);

  useEffect(() => {
    return () => {
      if (manualPauseTimerRef.current !== null) {
        window.clearTimeout(manualPauseTimerRef.current);
      }
    };
  }, []);

  const stepSlider = useCallback(
    (dir: 1 | -1, isManual: boolean) => {
      if (total <= 1 || isAnimatingRef.current) return;
      if (isManual) pauseBrieflyForManual();
      lastDirRef.current = dir;
      setActiveIndex((prev) => (((prev + dir) % total) + total) % total);
    },
    [pauseBrieflyForManual, total]
  );

  const handleSelectIndex = (targetIdx: number) => {
    if (targetIdx === activeIndex || isAnimatingRef.current) return;
    pauseBrieflyForManual();
    const forwardDist = (((targetIdx - activeIndex) % total) + total) % total;
    lastDirRef.current = forwardDist <= total / 2 ? 1 : -1;
    setActiveIndex(targetIdx);
  };

  // Auto-advance every 4 seconds unless hovered or manually interacted with
  useEffect(() => {
    if (total <= 1 || isHovered || isManualPaused || prefersReducedMotion()) {
      return;
    }
    const timer = window.setInterval(() => {
      stepSlider(1, false);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [total, isHovered, isManualPaused, stepSlider]);

  // Keep stacked deck centered and responsive on resize
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || total === 0) return;

    const applyResponsiveLayout = () => {
      if (isAnimatingRef.current) return;
      const metrics = getStackMetrics(stage.clientWidth || window.innerWidth);
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const depth = getStackDepth(i, activeIndex, total);
        const slot = getStackSlot(depth, total, metrics);
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          ...slot,
        });
      });
    };

    const observer = new ResizeObserver(applyResponsiveLayout);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [activeIndex, total]);

  // Animate card stack transitions with GSAP Flip + card peel/tuck choreography
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || total === 0) return;

    const metrics = getStackMetrics(stage.clientWidth || window.innerWidth);
    const prevActive = prevActiveRef.current;
    prevActiveRef.current = activeIndex;

    const cardEls = cardRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (cardEls.length === 0) return;

    const isInitialMount = prevActive === activeIndex;
    const reduced = prefersReducedMotion();

    if (isInitialMount || reduced) {
      gsap.killTweensOf(cardEls);
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const depth = getStackDepth(i, activeIndex, total);
        const slot = getStackSlot(depth, total, metrics);
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          ...slot,
        });
      });
      isAnimatingRef.current = false;
      return;
    }

    // Kill any leftover animations before capturing Flip state
    timelineRef.current?.kill();
    gsap.killTweensOf(cardEls);

    const flipState = Flip.getState(cardEls, {
      props: 'opacity,zIndex',
      simple: true,
    });

    // Place every card in its new target stack position
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const depth = getStackDepth(i, activeIndex, total);
      const slot = getStackSlot(depth, total, metrics);
      gsap.set(card, {
        xPercent: -50,
        yPercent: -50,
        ...slot,
      });
    });

    const isSingleForward = (((prevActive + 1) % total) + total) % total === activeIndex;
    const isSingleBackward = (((prevActive - 1) % total) + total) % total === activeIndex;

    isAnimatingRef.current = true;

    const masterTl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
        timelineRef.current = null;
      },
      onInterrupt: () => {
        isAnimatingRef.current = false;
      },
    });
    timelineRef.current = masterTl;

    if (isSingleForward && total > 2) {
      const leavingCard = cardRefs.current[prevActive];
      const deckCards = cardEls.filter((el) => el !== leavingCard);

      const deckFlip = Flip.from(flipState, {
        targets: deckCards,
        duration: 0.62,
        ease: 'power3.out',
        stagger: 0.02,
      });
      masterTl.add(deckFlip, 0);

      if (leavingCard) {
        const frontSlot = getStackSlot(0, total, metrics);
        const backSlot = getStackSlot(total - 1, total, metrics);

        gsap.set(leavingCard, {
          xPercent: -50,
          yPercent: -50,
          x: frontSlot.x,
          y: frontSlot.y,
          scale: frontSlot.scale,
          rotation: 0,
          opacity: 1,
          zIndex: total + 25,
        });

        masterTl
          .to(
            leavingCard,
            {
              x: frontSlot.x - metrics.peelX,
              y: frontSlot.y + metrics.peelY,
              rotation: -4.5,
              scale: 0.96,
              opacity: 0.96,
              duration: 0.25,
              ease: 'power2.out',
            },
            0
          )
          .set(leavingCard, { zIndex: backSlot.zIndex }, 0.25)
          .to(
            leavingCard,
            {
              x: backSlot.x,
              y: backSlot.y,
              rotation: 0,
              scale: backSlot.scale,
              opacity: backSlot.opacity,
              duration: 0.42,
              ease: 'power2.inOut',
            },
            0.25
          );
      }
    } else if (isSingleBackward && total > 2) {
      const enteringCard = cardRefs.current[activeIndex];
      const deckCards = cardEls.filter((el) => el !== enteringCard);

      const deckFlip = Flip.from(flipState, {
        targets: deckCards,
        duration: 0.62,
        ease: 'power3.out',
        stagger: 0.02,
      });
      masterTl.add(deckFlip, 0);

      if (enteringCard) {
        const prevSlot = getStackSlot(total - 1, total, metrics);
        const frontSlot = getStackSlot(0, total, metrics);

        gsap.set(enteringCard, {
          xPercent: -50,
          yPercent: -50,
          x: prevSlot.x,
          y: prevSlot.y,
          scale: prevSlot.scale,
          rotation: 0,
          opacity: prevSlot.opacity,
          zIndex: prevSlot.zIndex,
        });

        masterTl
          .to(
            enteringCard,
            {
              x: prevSlot.x + metrics.peelX * 0.9,
              y: prevSlot.y - metrics.peelY,
              rotation: 4.5,
              scale: 0.96,
              opacity: 1,
              duration: 0.24,
              ease: 'power2.out',
            },
            0
          )
          .set(enteringCard, { zIndex: frontSlot.zIndex + 10 }, 0.24)
          .to(
            enteringCard,
            {
              x: frontSlot.x,
              y: frontSlot.y,
              rotation: 0,
              scale: frontSlot.scale,
              opacity: 1,
              duration: 0.43,
              ease: 'power3.out',
            },
            0.24
          )
          .set(enteringCard, { zIndex: frontSlot.zIndex }, 0.67);
      }
    } else {
      const fullFlip = Flip.from(flipState, {
        targets: cardEls,
        duration: 0.68,
        ease: 'power3.inOut',
        stagger: 0.022,
      });
      masterTl.add(fullFlip, 0);
    }

    return () => {
      masterTl.kill();
      isAnimatingRef.current = false;
    };
  }, [activeIndex, total]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    pauseBrieflyForManual();
    onQuickAdd(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  if (total === 0) return null;

  const activeProduct = products[activeIndex];
  const visibleBackCount = Math.min(total - 1, 4);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Best-Selling 925 Signatures Card Stack"
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={() => setIsHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepSlider(1, true);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepSlider(-1, true);
        }
      }}
      className="space-y-6 focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
    >
      {/* Centered Layered GSAP Flip Card Stack Stage */}
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          didDragRef.current = false;
          pointerDownXRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerDownXRef.current === null) return;
          const deltaX = e.clientX - pointerDownXRef.current;
          pointerDownXRef.current = null;
          if (Math.abs(deltaX) > 42) {
            didDragRef.current = true;
            stepSlider(deltaX < 0 ? 1 : -1, true);
          }
        }}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const deltaX = endX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(deltaX) > 38) {
            didDragRef.current = true;
            stepSlider(deltaX < 0 ? 1 : -1, true);
          }
        }}
        className="relative w-full h-[430px] sm:h-[495px] lg:h-[535px] overflow-x-clip overflow-y-visible touch-pan-y select-none"
      >
        {products.map((product, index) => {
          const depth = getStackDepth(index, activeIndex, total);
          const isFront = depth === 0;
          const isHidden = depth > visibleBackCount;
          const isWishlisted = wishlistIds.includes(product.id);
          const isJustAdded = addedId === product.id;

          const layerSurfaceClass = isFront
            ? 'bg-white border-[#0B0B0C] shadow-[0_24px_56px_rgba(11,11,12,0.16)]'
            : depth === 1
              ? 'bg-[#FAFAFA] border-[#52525B] shadow-[0_14px_30px_rgba(11,11,12,0.09)] hover:border-[#0B0B0C] cursor-pointer'
              : depth === 2
                ? 'bg-[#F4F4F5] border-[#71717A] shadow-[0_10px_22px_rgba(11,11,12,0.06)] hover:border-[#3F3F46] cursor-pointer'
                : 'bg-[#E4E4E7] border-[#A1A1AA] shadow-[0_6px_14px_rgba(11,11,12,0.04)] hover:border-[#52525B] cursor-pointer';

          return (
            <article
              key={product.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              aria-hidden={isHidden}
              onClick={() => {
                if (didDragRef.current) {
                  didDragRef.current = false;
                  return;
                }
                if (!isFront && !isHidden) {
                  handleSelectIndex(index);
                }
              }}
              className={`group absolute top-1/2 left-1/2 w-[258px] sm:w-[308px] lg:w-[350px] flex flex-col border transition-colors duration-200 will-change-transform ${layerSurfaceClass}`}
              style={{ pointerEvents: isHidden ? 'none' : 'auto' }}
            >
              {/* Product Image Frame */}
              <div className="relative aspect-[4/3] w-full bg-[#F4F4F5] overflow-hidden">
                <button
                  type="button"
                  tabIndex={isFront ? 0 : -1}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    if (isFront) {
                      onSelectProduct(product.id);
                    } else {
                      handleSelectIndex(index);
                    }
                  }}
                  aria-label={
                    isFront
                      ? `View ${product.name}`
                      : `Bring ${product.name} to front of stack`
                  }
                  className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B0B0C]"
                >
                  <SafeImage
                    src={product.image}
                    alt={`${product.name} in 925 Sterling Silver`}
                    className="w-full h-full"
                    imgClassName={
                      isFront
                        ? 'group-hover:scale-[1.03]'
                        : 'opacity-90'
                    }
                    objectFit={product.imageFit ?? 'cover'}
                    objectPosition={product.imagePosition ?? '50% 50%'}
                    fallbackTitle={product.name}
                  />
                </button>

                {isFront && (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2 py-1 bg-white/95 backdrop-blur-sm border border-[#E4E4E7] text-[10px] font-semibold tracking-widest text-[#0B0B0C] tabular-nums"
                    >
                      {String(index + 1).padStart(2, '0')} /{' '}
                      {String(total).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        pauseBrieflyForManual();
                        onToggleWishlist(product.id);
                      }}
                      aria-label={
                        isWishlisted
                          ? `Remove ${product.name} from wishlist`
                          : `Save ${product.name} to wishlist`
                      }
                      className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-9 h-9 bg-white/95 backdrop-blur-sm border border-[#E4E4E7] flex items-center justify-center text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          isWishlisted
                            ? 'fill-[#0B0B0C] text-[#0B0B0C]'
                            : 'text-[#52525B]'
                        }`}
                      />
                    </button>
                  </>
                )}
              </div>

              {/* Product Details */}
              <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3.5">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-xs text-[#71717A]">
                    <span className="truncate">{product.categoryLabel}</span>
                    {product.shortTag && (
                      <span className="hidden sm:inline shrink-0 text-[#3F3F46] font-medium">
                        {product.shortTag}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    tabIndex={isFront ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (didDragRef.current) {
                        didDragRef.current = false;
                        return;
                      }
                      if (isFront) {
                        onSelectProduct(product.id);
                      } else {
                        handleSelectIndex(index);
                      }
                    }}
                    className="text-left block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
                  >
                    <h3 className="font-sans text-[13px] sm:text-base font-semibold text-[#0B0B0C] group-hover:text-[#52525B] transition-colors leading-snug line-clamp-1">
                      {product.name}
                    </h3>
                  </button>

                  <p className="text-[11px] sm:text-xs text-[#71717A] tabular-nums line-clamp-1">
                    925 Sterling Silver <span aria-hidden="true">·</span>{' '}
                    {product.specs.weightGrams}
                    {product.specs.availableSizes && (
                      <span className="hidden sm:inline">
                        {' '}
                        <span aria-hidden="true">·</span> Sizes 10–22
                      </span>
                    )}
                  </p>
                </div>

                {/* Price & Add to Bag Footer */}
                <div className="pt-2.5 border-t border-[#F4F4F5] flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums min-w-0">
                    <span className="text-xs sm:text-[15px] font-semibold text-[#0B0B0C]">
                      {formatPrice(product.price)}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-[10px] sm:text-xs text-[#A1A1AA] line-through">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    tabIndex={isFront ? 0 : -1}
                    onClick={(e) => {
                      if (!isFront) {
                        e.stopPropagation();
                        handleSelectIndex(index);
                        return;
                      }
                      handleQuickAdd(e, product);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 min-h-[36px] sm:min-h-[38px] py-1.5 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isJustAdded
                        ? 'bg-[#27272A] text-white'
                        : 'bg-[#0B0B0C] text-white hover:bg-[#27272A]'
                    }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Centered Navigation Arrows + Dots + Active Details CTA */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => stepSlider(-1, true)}
          aria-label="Previous product card"
          className="w-11 h-11 rounded-full bg-white border border-[#D4D4D8] text-[#0B0B0C] flex items-center justify-center hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Choose product card"
        >
          {products.map((product, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={product.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Select ${product.name}`}
                onClick={() => handleSelectIndex(idx)}
                className="min-h-[40px] px-1.5 flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-[3px] transition-all duration-300 ${
                    isActive
                      ? 'w-7 bg-[#0B0B0C]'
                      : 'w-3 bg-[#D4D4D8] hover:bg-[#71717A]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => stepSlider(1, true)}
          aria-label="Next product card"
          className="w-11 h-11 rounded-full bg-[#0B0B0C] border border-[#0B0B0C] text-white flex items-center justify-center hover:bg-[#27272A] transition-colors cursor-pointer shrink-0"
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        {activeProduct && (
          <button
            type="button"
            onClick={() => onSelectProduct(activeProduct.id)}
            className="inline-flex items-center gap-1.5 px-4 min-h-[42px] py-2 bg-white border border-[#D4D4D8] text-[#0B0B0C] text-xs font-semibold tracking-wider uppercase hover:border-[#0B0B0C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
