import React from 'react';

interface ShinobiLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const ShinobiLogo: React.FC<ShinobiLogoProps> = ({
  size = 32,
  showWordmark = true,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="shinobi-metal" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#FF7A18" />
          </linearGradient>
          <linearGradient id="shinobi-ember" x1="16" y1="48" x2="48" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D72638" />
            <stop offset="60%" stopColor="#FF7A18" />
            <stop offset="100%" stopColor="#FFB347" />
          </linearGradient>
        </defs>
        {/* Outer chakra ring broken with brushstroke gap */}
        <path
          d="M52.5 22.5A22.5 22.5 0 1 0 54 36.5"
          stroke="url(#shinobi-metal)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Inner faint geometric orbit */}
        <circle cx="32" cy="32" r="15.5" stroke="#FF7A18" strokeOpacity="0.35" strokeWidth="1.2" />
        {/* Original brushstroke blade / kunai sweep */}
        <path
          d="M19 46L39.5 14.5C41.2 12 44.8 14.2 43.2 16.9L31.5 36.5L47 26.5L36.5 41.5L19 46Z"
          fill="url(#shinobi-ember)"
        />
        {/* Central metallic focal node */}
        <circle cx="32" cy="32" r="2.6" fill="#F8FAFC" />
      </svg>
      {showWordmark && (
        <span className="font-display text-[15px] font-bold tracking-[0.14em] text-ink whitespace-nowrap">
          SHINOBI STUDIO
        </span>
      )}
    </span>
  );
};
