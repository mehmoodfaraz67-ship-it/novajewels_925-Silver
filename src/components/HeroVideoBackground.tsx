import { useEffect, useRef } from 'react';

interface HeroVideoBackgroundProps {
  src: string;
  poster?: string;
}

export function HeroVideoBackground({ src, poster }: HeroVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const ensurePlay = () => {
      if (video.paused) {
        video.play().catch(() => {
          // Autoplay may be deferred on low-power mode until interaction
        });
      }
    };

    ensurePlay();
    video.addEventListener('canplay', ensurePlay);
    return () => {
      video.removeEventListener('canplay', ensurePlay);
    };
  }, [src]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#0B0B0C] pointer-events-none"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    </div>
  );
}
