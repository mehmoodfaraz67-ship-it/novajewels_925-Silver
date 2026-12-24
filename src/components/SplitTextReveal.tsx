import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

interface SplitTextRevealProps {
  text: string;
  as?: 'h2' | 'p' | 'span';
  className?: string;
  startDelayMs?: number;
  staggerSec?: number;
  durationSec?: number;
  holdSec?: number;
  loop?: boolean;
}

export function SplitTextReveal({
  text,
  as = 'p',
  className = '',
  startDelayMs = 0,
  staggerSec = 0.035,
  durationSec = 0.65,
  holdSec = 2.6,
  loop = true,
}: SplitTextRevealProps) {
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    let isDisposed = false;
    let ctx: gsap.Context | undefined;
    let activeSplit: SplitText | undefined;
    let initialCall: gsap.core.Tween | undefined;
    let nextCall: gsap.core.Tween | undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(el, { opacity: 1 });
      return;
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    const runRevertPass = () => {
      if (isDisposed || !elRef.current) return;

      activeSplit?.revert();
      gsap.set(el, { opacity: 1 });

      activeSplit = SplitText.create(el, {
        type: 'chars,words',
        charsClass: 'revert-char-box',
      });

      if (!activeSplit.chars || activeSplit.chars.length === 0) {
        return;
      }

      gsap.from(activeSplit.chars, {
        opacity: 0,
        scale: 0,
        y: 16,
        rotation: () => gsap.utils.random(-18, 18),
        transformOrigin: '50% 50%',
        stagger: staggerSec,
        duration: durationSec,
        ease: 'back.out(1.7)',
        onComplete: () => {
          activeSplit?.revert();
          if (!isDisposed && loop) {
            nextCall = gsap.delayedCall(holdSec, runRevertPass);
          }
        },
      });
    };

    fontsReady.then(() => {
      if (isDisposed || !elRef.current) return;

      ctx = gsap.context(() => {
        gsap.set(el, { opacity: 1 });
        if (startDelayMs > 0) {
          initialCall = gsap.delayedCall(startDelayMs / 1000, runRevertPass);
        } else {
          runRevertPass();
        }
      }, el);
    });

    return () => {
      isDisposed = true;
      initialCall?.kill();
      nextCall?.kill();
      activeSplit?.revert();
      ctx?.revert();
    };
  }, [text, startDelayMs, staggerSec, durationSec, holdSec, loop]);

  const Tag = as;

  return (
    <Tag
      ref={elRef as React.RefObject<never>}
      className={`${className} opacity-0`}
    >
      {text}
    </Tag>
  );
}
