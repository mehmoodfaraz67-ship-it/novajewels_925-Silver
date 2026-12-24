import { useEffect, useState } from 'react';
import { Gem } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  zoomScale?: number;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  objectFit = 'cover',
  objectPosition = '50% 50%',
  zoomScale = 1,
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4F4F5] via-[#E4E4E7] to-[#D4D4D8] text-[#52525B] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="w-8 h-8 text-[#71717A] mb-2" strokeWidth={1.25} />
        <span className="font-display text-base font-medium text-[#0B0B0C]">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#71717A] mt-1">925 Sterling Silver</span>
      </div>
    );
  }

  const isContain = objectFit === 'contain';

  return (
    <div
      className={`overflow-hidden ${
        isContain
          ? 'bg-gradient-to-r from-[#AEAEB2] via-[#ECECEE] to-[#FAFAFA]'
          : 'bg-[#F4F4F5]'
      } ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={{
          objectPosition,
          transform: zoomScale !== 1 ? `scale(${zoomScale})` : undefined,
          transformOrigin: objectPosition,
        }}
        className={`w-full h-full ${
          isContain ? 'object-contain' : 'object-cover'
        } transition-transform duration-300 ease-out ${imgClassName}`}
      />
    </div>
  );
}
