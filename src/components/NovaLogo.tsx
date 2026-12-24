interface NovaLogoProps {
  className?: string;
  showWordmark?: boolean;
  tone?: 'dark' | 'light';
  logoUrl?: string;
  wordmark?: string;
}

const DEFAULT_LOGO_URL = '/assets/aistudio/2_20261016_004628_0005_9a694faa.png';

export function NovaLogo({
  className = '',
  showWordmark = true,
  tone = 'dark',
  logoUrl,
  wordmark,
}: NovaLogoProps) {
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0B0B0C]';
  const resolvedLogo = logoUrl?.trim() || DEFAULT_LOGO_URL;
  const isCustomLogo = resolvedLogo !== DEFAULT_LOGO_URL;
  const resolvedWordmark = wordmark?.trim() || 'NOVA JEWELS';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span className="inline-flex w-8 h-8 sm:w-10 sm:h-10 bg-[#0B0B0C] border border-[#D4D4D8] overflow-hidden items-center justify-center shrink-0">
        <img
          src={resolvedLogo}
          alt={`${resolvedWordmark} emblem`}
          decoding="async"
          className={
            isCustomLogo
              ? 'w-full h-full object-contain'
              : 'w-full h-full object-cover origin-[50%_37.5%] scale-[1.94]'
          }
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display text-[15px] min-[400px]:text-lg sm:text-[1.35rem] font-medium tracking-[0.09em] sm:tracking-[0.12em] leading-none uppercase ${textColor}`}
        >
          {resolvedWordmark}
        </span>
      )}
    </span>
  );
}
