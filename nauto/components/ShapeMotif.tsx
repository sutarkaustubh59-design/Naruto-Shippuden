import React from 'react';
import type { ShapeVariant } from '../types/studio';

interface ShapeMotifProps {
  variant: ShapeVariant;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  className?: string;
}

export const ShapeMotif: React.FC<ShapeMotifProps> = ({
  variant,
  fill = '#FF7A18',
  stroke = 'none',
  strokeWidth = 2,
  borderRadius = 0,
  className = 'w-full h-full',
}) => {
  const safeFill = fill || 'none';
  const safeStroke = stroke || 'none';

  switch (variant) {
    case 'rect':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={className}>
          <rect
            x={strokeWidth / 2}
            y={strokeWidth / 2}
            width={Math.max(1, 100 - strokeWidth)}
            height={Math.max(1, 100 - strokeWidth)}
            rx={Math.min(48, borderRadius / 2)}
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );

    case 'circle':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle
            cx="50"
            cy="50"
            r={Math.max(4, 48 - strokeWidth)}
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );

    case 'ring':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(2, strokeWidth)}
          />
          <circle
            cx="50"
            cy="50"
            r="34"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
        </svg>
      );

    case 'line':
      return (
        <svg viewBox="0 0 100 12" preserveAspectRatio="none" className={className}>
          <rect
            x="0"
            y="2"
            width="100"
            height="8"
            rx="4"
            fill={safeFill !== 'none' ? safeFill : safeStroke}
          />
        </svg>
      );

    case 'triangle':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <polygon
            points="50,8 94,88 6,88"
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'chakra-seal':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(2, strokeWidth)}
            strokeDasharray="16 6"
          />
          <circle
            cx="60"
            cy="60"
            r="38"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(1.5, strokeWidth * 0.7)}
            strokeOpacity="0.8"
          />
          <path
            d="M60 22 C74 36, 74 52, 60 60 C46 68, 46 84, 60 98 M22 60 C36 46, 52 46, 60 60 C68 74, 84 74, 98 60"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(1.5, strokeWidth * 0.7)}
            strokeLinecap="round"
          />
          <circle cx="60" cy="60" r="7" fill={safeStroke !== 'none' ? safeStroke : safeFill} />
        </svg>
      );

    case 'crimson-cloud':
      return (
        <svg viewBox="0 0 160 100" className={className}>
          <path
            d="M34 68 C16 68, 12 48, 28 42 C26 24, 52 14, 68 28 C82 8, 122 14, 126 38 C148 38, 152 68, 130 70 L34 68 Z"
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <path
            d="M52 50 C52 38, 70 36, 72 48 M100 44 C100 32, 118 34, 116 48"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : '#08090F'}
            strokeWidth={Math.max(2, strokeWidth * 0.8)}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'kunai':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path
            d="M96 14 L52 42 L68 58 L96 14 Z M60 50 L36 74"
            fill={safeFill !== 'none' ? safeFill : safeStroke}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line
            x1="56"
            y1="54"
            x2="30"
            y2="80"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(4, strokeWidth * 2)}
            strokeLinecap="round"
          />
          <circle
            cx="22"
            cy="88"
            r="9"
            fill="none"
            stroke={safeStroke !== 'none' ? safeStroke : safeFill}
            strokeWidth={Math.max(2.5, strokeWidth)}
          />
        </svg>
      );

    case 'shuriken':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <path
            d="M60 6 L72 48 L114 60 L72 72 L60 114 L48 72 L6 60 L48 48 Z"
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <circle cx="60" cy="60" r="11" fill="#08090F" stroke={safeStroke} strokeWidth={Math.max(1.5, strokeWidth * 0.8)} />
        </svg>
      );

    case 'scroll-bar':
      return (
        <svg viewBox="0 0 140 80" className={className}>
          <rect
            x="22"
            y="18"
            width="96"
            height="44"
            rx="4"
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
          />
          <rect x="10" y="10" width="16" height="60" rx="6" fill={safeStroke !== 'none' ? safeStroke : safeFill} />
          <rect x="114" y="10" width="16" height="60" rx="6" fill={safeStroke !== 'none' ? safeStroke : safeFill} />
        </svg>
      );

    case 'eye-motif':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          <circle
            cx="60"
            cy="60"
            r="48"
            fill={safeFill !== 'none' ? safeFill : '#11131C'}
            stroke={safeStroke !== 'none' ? safeStroke : '#D72638'}
            strokeWidth={Math.max(3, strokeWidth)}
          />
          <circle cx="60" cy="60" r="28" fill="none" stroke={safeStroke !== 'none' ? safeStroke : '#D72638'} strokeWidth="2.5" />
          <circle cx="60" cy="60" r="10" fill={safeStroke !== 'none' ? safeStroke : '#D72638'} />
          <circle cx="60" cy="32" r="5" fill={safeStroke !== 'none' ? safeStroke : '#D72638'} />
          <circle cx="36" cy="74" r="5" fill={safeStroke !== 'none' ? safeStroke : '#D72638'} />
          <circle cx="84" cy="74" r="5" fill={safeStroke !== 'none' ? safeStroke : '#D72638'} />
        </svg>
      );

    case 'ripple-rings':
      return (
        <svg viewBox="0 0 120 120" className={className}>
          {[52, 40, 28, 16, 6].map((r) => (
            <circle
              key={r}
              cx="60"
              cy="60"
              r={r}
              fill={r === 6 ? (safeStroke !== 'none' ? safeStroke : safeFill) : 'none'}
              stroke={safeStroke !== 'none' ? safeStroke : safeFill}
              strokeWidth={r === 52 ? Math.max(2, strokeWidth) : 1.8}
              strokeOpacity={r === 52 ? 0.95 : 0.72}
            />
          ))}
        </svg>
      );

    case 'speech-bubble':
      return (
        <svg viewBox="0 0 160 100" preserveAspectRatio="none" className={className}>
          <path
            d="M16 12 H144 Q152 12 152 20 V68 Q152 76 144 76 H66 L36 94 L46 76 H16 Q8 76 8 68 V20 Q8 12 16 12 Z"
            fill={safeFill}
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
