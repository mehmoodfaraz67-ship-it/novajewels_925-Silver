import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(SplitText);

interface CoverCtaSplitTextProps {
  onShopNow: () => void;
  onExploreCraft: () => void;
}

export function CoverCtaSplitText({
  onShopNow,
  onExploreCraft,
}: CoverCtaSplitTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shopRef = useRef<HTMLSpanElement | null>(null);
  const craftRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const shopEl = shopRef.current;
    const craftEl = craftRef.current;
    if (!container || !shopEl || !craftEl) return;

    let isDisposed = false;
    let ctx: gsap.Context | undefined;
    let shopSplit: SplitText | undefined;
    let craftSplit: SplitText | undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    fontsReady.then(() => {
      if (isDisposed || !containerRef.current || !shopRef.current || !craftRef.current) {
        return;
      }

      ctx = gsap.context(() => {
        shopSplit = SplitText.create(shopEl, {
          type: 'words',
          wordsClass: 'word++',
          ignore: 'sup',
        });

        craftSplit = SplitText.create(craftEl, {
          type: 'words',
          wordsClass: 'word++',
          ignore: 'sup',
        });

        const words = [...(shopSplit.words ?? []), ...(craftSplit.words ?? [])];
        if (words.length === 0) return;

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 3.8,
          repeatRefresh: true,
        });

        tl.fromTo(
          words,
          {
            y: -70,
            opacity: 0,
            rotation: 'random(-80, 80)',
          },
          {
            y: 0,
            opacity: 1,
            rotation: 0,
            stagger: 0.1,
            duration: 1,
            ease: 'back',
          }
        );
      }, container);
    });

    return () => {
      isDisposed = true;
      shopSplit?.revert();
      craftSplit?.revert();
      ctx?.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pt-1 flex flex-wrap items-center gap-4 sm:gap-6"
    >
      <button
        type="button"
        onClick={onShopNow}
        className="inline-flex items-center gap-2.5 px-5 sm:px-7 min-h-[42px] py-3 bg-white text-[#0B0B0C] text-xs font-semibold tracking-wider uppercase hover:bg-[#E4E4E7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span ref={shopRef} className="inline-block">
          Shop Now
        </span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </button>

      <button
        type="button"
        onClick={onExploreCraft}
        className="text-xs sm:text-sm font-medium text-white border-b border-white pb-0.5 hover:text-[#D4D4D8] hover:border-[#D4D4D8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span ref={craftRef} className="inline-block">
          Explore Our Craft
        </span>
      </button>
    </div>
  );
}
