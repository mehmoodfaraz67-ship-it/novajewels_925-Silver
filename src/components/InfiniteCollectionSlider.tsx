import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CategorySlug } from '../types/store';
import { SafeImage } from './SafeImage';

export interface CollectionCategoryItem {
  slug: string;
  name: string;
  shortName?: string;
  subtitle: string;
  image: string;
}

interface InfiniteCollectionSliderProps {
  categories: CollectionCategoryItem[];
  onSelectCategory: (category: CategorySlug) => void;
}

interface SliderMetrics {
  step1X: number;
  step2X: number;
  edgeX: number;
}

function getSliderMetrics(containerWidth: number): SliderMetrics {
  if (containerWidth >= 1024) {
    return { step1X: 235, step2X: 420, edgeX: 560 };
  }
  if (containerWidth >= 640) {
    return { step1X: 185, step2X: 325, edgeX: 440 };
  }
  return { step1X: 118, step2X: 205, edgeX: 290 };
}

function getSignedOffset(index: number, active: number, total: number): number {
  const raw = (((index - active) % total) + total) % total;
  if (raw <= Math.floor(total / 2)) {
    return raw;
  }
  return raw - total;
}

function getSlotVisuals(offset: number, metrics: SliderMetrics) {
  if (offset === 0) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotationY: 0,
      opacity: 1,
      zIndex: 30,
      filter: 'brightness(1)',
    };
  }
  if (offset === -1) {
    return {
      x: -metrics.step1X,
      y: 6,
      scale: 0.82,
      rotationY: 12,
      opacity: 0.88,
      zIndex: 20,
      filter: 'brightness(0.96)',
    };
  }
  if (offset === 1) {
    return {
      x: metrics.step1X,
      y: 6,
      scale: 0.82,
      rotationY: -12,
      opacity: 0.88,
      zIndex: 20,
      filter: 'brightness(0.96)',
    };
  }
  if (offset === -2) {
    return {
      x: -metrics.step2X,
      y: 12,
      scale: 0.64,
      rotationY: 20,
      opacity: 0.45,
      zIndex: 10,
      filter: 'brightness(0.9)',
    };
  }
  if (offset === 2) {
    return {
      x: metrics.step2X,
      y: 12,
      scale: 0.64,
      rotationY: -20,
      opacity: 0.45,
      zIndex: 10,
      filter: 'brightness(0.9)',
    };
  }
  return {
    x: metrics.edgeX,
    y: 18,
    scale: 0.45,
    rotationY: 0,
    opacity: 0,
    zIndex: 1,
    filter: 'brightness(0.85)',
  };
}

export function InfiniteCollectionSlider({
  categories,
  onSelectCategory,
}: InfiniteCollectionSliderProps) {
  const total = categories.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevActiveRef = useRef<number>(0);
  const lastDirRef = useRef<1 | -1>(1);
  const metricsRef = useRef<SliderMetrics>(
    typeof window !== 'undefined'
      ? getSliderMetrics(window.innerWidth)
      : getSliderMetrics(1280)
  );
  const touchStartXRef = useRef<number | null>(null);
  const pointerDownXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stepSlider = useCallback(
    (dir: 1 | -1) => {
      if (total <= 1) return;
      lastDirRef.current = dir;
      setActiveIndex((prev) => (((prev + dir) % total) + total) % total);
    },
    [total]
  );

  const handleCardClick = (index: number) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    const offset = getSignedOffset(index, activeIndex, total);
    if (offset === 0) {
      onSelectCategory(categories[index].slug as CategorySlug);
      return;
    }
    stepSlider(offset > 0 ? 1 : -1);
  };

  // Gentle auto-advance every 4.2s when not hovered/focused
  useEffect(() => {
    if (total <= 1 || isPaused || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      stepSlider(1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [total, isPaused, stepSlider]);

  // Keep layout responsive on viewport / stage resize
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const applyImmediateLayout = () => {
      const width = stage.clientWidth || window.innerWidth;
      metricsRef.current = getSliderMetrics(width);

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const offset = getSignedOffset(i, activeIndex, total);
        const visuals = getSlotVisuals(offset, metricsRef.current);
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          transformPerspective: 1100,
          ...visuals,
        });
      });
    };

    const observer = new ResizeObserver(applyImmediateLayout);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [activeIndex, total]);

  // Animate GSAP depth-slider transition on activeIndex change
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const metrics = getSliderMetrics(stage.clientWidth || window.innerWidth);
    metricsRef.current = metrics;

    const prevActive = prevActiveRef.current;
    prevActiveRef.current = activeIndex;

    const isInitialMount = prevActive === activeIndex;
    const reduced = prefersReducedMotion();
    const dir = lastDirRef.current;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;

      const nextOffset = getSignedOffset(i, activeIndex, total);
      const prevOffset = getSignedOffset(i, prevActive, total);
      const targetVisuals = getSlotVisuals(nextOffset, metrics);

      gsap.killTweensOf(card);

      if (isInitialMount || reduced) {
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          transformPerspective: 1100,
          ...targetVisuals,
        });
        return;
      }

      // Leaving visible stage into back parking slot (total/2 slot)
      const isHiddenSlot = total % 2 === 0 && nextOffset === total / 2;
      const wasHiddenSlot = total % 2 === 0 && prevOffset === total / 2;

      if (isHiddenSlot) {
        const exitSign = prevOffset < 0 ? -1 : 1;
        gsap.to(card, {
          xPercent: -50,
          yPercent: -50,
          x: exitSign * metrics.edgeX,
          y: 18,
          scale: 0.45,
          rotationY: exitSign * -24,
          opacity: 0,
          zIndex: 1,
          duration: 0.55,
          ease: 'power2.inOut',
        });
        return;
      }

      // Entering from hidden backstage into visible outer slot
      if (wasHiddenSlot) {
        const entrySign = nextOffset > 0 ? 1 : -1;
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          x: entrySign * metrics.edgeX,
          y: 18,
          scale: 0.45,
          rotationY: entrySign * -24,
          opacity: 0,
          zIndex: 2,
          transformPerspective: 1100,
        });
      } else if (Math.abs(nextOffset - prevOffset) > 2) {
        const entrySign = dir > 0 ? 1 : -1;
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50,
          x: entrySign * metrics.edgeX,
          y: 18,
          scale: 0.45,
          opacity: 0,
          zIndex: 2,
        });
      }

      gsap.to(card, {
        xPercent: -50,
        yPercent: -50,
        transformPerspective: 1100,
        ...targetVisuals,
        duration: 0.65,
        ease: 'power3.out',
      });
    });
  }, [activeIndex, total]);

  const activeCategory = categories[activeIndex];

  return (
    <div
      className="space-y-5 sm:space-y-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      {/* Depth Perspective Infinite Card Slider Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured 925 Collections Slider"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepSlider(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepSlider(-1);
          }
        }}
        onPointerDown={(e) => {
          didDragRef.current = false;
          pointerDownXRef.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerDownXRef.current === null) return;
          const deltaX = e.clientX - pointerDownXRef.current;
          pointerDownXRef.current = null;
          if (Math.abs(deltaX) > 45) {
            didDragRef.current = true;
            stepSlider(deltaX < 0 ? 1 : -1);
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
          if (Math.abs(deltaX) > 40) {
            stepSlider(deltaX < 0 ? 1 : -1);
          }
        }}
        className="relative w-full h-[300px] sm:h-[360px] lg:h-[400px] overflow-hidden select-none focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
      >
        {categories.map((category, index) => {
          const offset = getSignedOffset(index, activeIndex, total);
          const isCenter = offset === 0;
          const isHidden = total % 2 === 0 && offset === total / 2;

          return (
            <button
              key={category.slug}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              type="button"
              aria-hidden={isHidden}
              tabIndex={isHidden ? -1 : 0}
              aria-label={
                isCenter
                  ? `Open ${category.name} collection`
                  : `Focus ${category.name}`
              }
              onClick={() => handleCardClick(index)}
              className={`group absolute top-1/2 left-1/2 w-[190px] sm:w-[250px] lg:w-[295px] text-left bg-white border transition-colors duration-200 cursor-pointer flex flex-col will-change-transform focus-visible:outline-2 focus-visible:outline-[#0B0B0C] ${
                isCenter
                  ? 'border-[#0B0B0C] shadow-[0_24px_54px_rgba(11,11,12,0.16)]'
                  : 'border-[#E4E4E7] shadow-[0_12px_28px_rgba(11,11,12,0.06)] hover:border-[#A1A1AA]'
              }`}
              style={{ pointerEvents: isHidden ? 'none' : 'auto' }}
            >
              <div className="aspect-[4/3] w-full bg-[#F4F4F5] overflow-hidden relative">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full"
                  imgClassName={isCenter ? 'group-hover:scale-[1.04]' : ''}
                  fallbackTitle={category.name}
                />
              </div>

              <div className="p-3 sm:p-4 flex items-center justify-between gap-2 bg-white border-t border-[#E4E4E7] w-full">
                <div className="min-w-0">
                  <h3 className="font-sans text-xs sm:text-sm font-semibold text-[#0B0B0C] leading-snug line-clamp-1">
                    {category.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#71717A] mt-0.5 line-clamp-1">
                    {category.subtitle}
                  </p>
                </div>
                <ArrowRight
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-all ${
                    isCenter
                      ? 'text-[#0B0B0C] group-hover:translate-x-0.5'
                      : 'text-[#A1A1AA]'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Centered Circular Prev / Next Controls + Active Collection Quick Link */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => stepSlider(-1)}
          aria-label="Previous collection"
          className="w-11 h-11 rounded-full bg-white border border-[#D4D4D8] text-[#0B0B0C] flex items-center justify-center hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            activeCategory &&
            onSelectCategory(activeCategory.slug as CategorySlug)
          }
          className="px-5 py-2.5 min-h-[42px] bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Shop {activeCategory?.shortName ?? activeCategory?.name}
        </button>

        <button
          type="button"
          onClick={() => stepSlider(1)}
          aria-label="Next collection"
          className="w-11 h-11 rounded-full bg-white border border-[#D4D4D8] text-[#0B0B0C] flex items-center justify-center hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
