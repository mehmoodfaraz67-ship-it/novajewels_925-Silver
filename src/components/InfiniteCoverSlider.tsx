import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroCoverSlide } from '../data/products';
import { SafeImage } from './SafeImage';

interface InfiniteCoverSliderProps {
  slides: HeroCoverSlide[];
}

export function InfiniteCoverSlider({ slides }: InfiniteCoverSliderProps) {
  const total = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const stepSlide = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setActiveIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      stepSlide(1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, stepSlide, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 45) {
      stepSlide(diff > 0 ? 1 : -1);
    }
  };

  return (
    <div
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#0B0B0C]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {slides.map((slide, idx) => {
        const isCurrent = idx === activeIndex;
        const isAdjacent =
          idx === (activeIndex + 1) % total ||
          idx === (activeIndex - 1 + total) % total;

        return (
          <div
            key={slide.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 w-full h-full transform-gpu will-change-[opacity,transform] transition-all duration-[1600ms] ease-in-out ${
              isCurrent
                ? 'opacity-100 scale-100 z-10'
                : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
            }`}
          >
            <SafeImage
              src={slide.image}
              alt={slide.alt}
              objectPosition="55% 45%"
              loading={isCurrent || isAdjacent ? 'eager' : 'lazy'}
              className="w-full h-full"
              fallbackTitle="NovaJewels 925 Sterling Silver"
            />
          </div>
        );
      })}
    </div>
  );
}
