import React, { useEffect, useRef, useState } from 'react';
import type { CanvasEffects, CanvasLayer, DesignBackground } from '../types/studio';
import { ShapeMotif } from './ShapeMotif';
import { hexToRgba } from '../utils/exportCanvas';

interface DesignPreviewProps {
  width: number;
  height: number;
  background: DesignBackground;
  effects: CanvasEffects;
  layers: CanvasLayer[];
  className?: string;
}

export function getTextEffectStyle(layer: CanvasLayer): React.CSSProperties {
  const effect = layer.textEffect || 'none';
  const baseColor = layer.color || '#F8FAFC';

  switch (effect) {
    case 'neon':
      return {
        color: baseColor,
        textShadow: `0 0 10px ${layer.shadowColor || baseColor}, 0 0 24px ${layer.shadowColor || baseColor}`,
      };
    case 'fire':
      return {
        color: '#FFF7ED',
        textShadow: '0 0 12px #FF7A18, 0 0 28px #D72638',
      };
    case 'ice':
      return {
        color: '#E0F2FE',
        textShadow: '0 0 12px #38BDF8, 0 0 24px #0284C7',
      };
    case 'lightning':
      return {
        color: '#F8FAFC',
        textShadow: '0 0 10px #38BDF8, 0 0 26px #8B5CF6',
      };
    case 'metallic':
      return {
        backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #94A3B8 55%, #F8FAFC 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      };
    case 'gradient':
      return {
        backgroundImage: 'linear-gradient(120deg, #F8FAFC 0%, #C4B5FD 48%, #FF7A18 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      };
    case '3d':
      return {
        color: baseColor,
        textShadow: '4px 4px 0px rgba(8,9,15,0.9), 7px 7px 0px rgba(255,122,24,0.45)',
      };
    case 'outline':
      return {
        color: 'transparent',
        WebkitTextStroke: `2px ${baseColor}`,
      };
    default:
      return {
        color: baseColor,
        textShadow:
          layer.shadowBlur && layer.shadowBlur > 0
            ? `${layer.shadowOffsetX || 0}px ${layer.shadowOffsetY || 0}px ${layer.shadowBlur}px ${layer.shadowColor || 'rgba(0,0,0,0.6)'}`
            : undefined,
      };
  }
}

export const DesignPreview: React.FC<DesignPreviewProps> = ({
  width,
  height,
  background,
  effects,
  layers,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setScale(Math.min(rect.width / width, rect.height / height));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  const bgStyle: React.CSSProperties =
    background.type === 'gradient'
      ? {
          backgroundImage: `linear-gradient(${background.gradientAngle ?? 135}deg, ${background.gradientFrom || background.color}, ${background.gradientTo || '#FF7A18'})`,
        }
      : { backgroundColor: background.color || '#08090F' };

  const auraOrigin = {
    center: '50% 50%',
    top: '50% 18%',
    bottom: '50% 82%',
    left: '22% 50%',
    right: '78% 50%',
  }[effects.auraPosition];

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-[#08090F] ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left pointer-events-none select-none"
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          ...bgStyle,
        }}
      >
        {background.type === 'image' && background.imageSrc && (
          <>
            <img
              src={background.imageSrc}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {background.overlayOpacity ? (
              <div
                className="absolute inset-0"
                style={{ backgroundColor: `rgba(8,9,15,${background.overlayOpacity})` }}
              />
            ) : null}
          </>
        )}

        {effects.auraIntensity > 0 && (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at ${auraOrigin}, ${hexToRgba(effects.auraColor, effects.auraIntensity * 0.6)} 0%, transparent 65%)`,
            }}
          />
        )}

        {effects.speedLines > 0 && (
          <div
            className="absolute inset-0"
            style={{
              opacity: effects.speedLines * 0.55,
              backgroundImage:
                'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.45) 0deg 0.8deg, transparent 0.8deg 6deg)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 50%, transparent 32%, black 70%)',
              maskImage: 'radial-gradient(circle at 50% 50%, transparent 32%, black 70%)',
            }}
          />
        )}

        {effects.halftone > 0 && (
          <div
            className="absolute inset-0"
            style={{
              opacity: effects.halftone * 0.45,
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)',
              backgroundSize: '14px 14px',
            }}
          />
        )}

        {layers
          .filter((l) => !l.hidden)
          .map((layer) => (
            <div
              key={layer.id}
              className="absolute"
              style={{
                left: layer.x,
                top: layer.y,
                width: layer.width,
                height: layer.height,
                opacity: layer.opacity,
                transform: `rotate(${layer.rotation}deg)`,
                transformOrigin: 'center center',
              }}
            >
              {layer.type === 'text' && (
                <div
                  className="w-full h-full whitespace-pre-wrap break-words"
                  style={{
                    fontFamily: layer.fontFamily || '"Archivo", sans-serif',
                    fontSize: layer.fontSize || 48,
                    fontWeight: layer.fontWeight || 700,
                    textAlign: layer.textAlign || 'left',
                    letterSpacing: `${layer.letterSpacing || 0}px`,
                    lineHeight: layer.lineHeight || 1.15,
                    textTransform: layer.textTransform || 'none',
                    ...getTextEffectStyle(layer),
                  }}
                >
                  {layer.text}
                </div>
              )}
              {layer.type === 'image' && layer.src && (
                <img
                  src={layer.src}
                  alt={layer.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full"
                  style={{
                    objectFit: layer.fit || 'cover',
                    borderRadius: layer.borderRadius || 0,
                  }}
                />
              )}
              {(layer.type === 'shape' || layer.type === 'sticker') && layer.shape && (
                <ShapeMotif
                  variant={layer.shape}
                  fill={layer.fill}
                  stroke={layer.stroke}
                  strokeWidth={layer.strokeWidth}
                  borderRadius={layer.borderRadius}
                />
              )}
            </div>
          ))}

        {effects.vignette > 0 && (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 50%, transparent 45%, rgba(4,5,10,${effects.vignette * 0.85}) 100%)`,
            }}
          />
        )}
      </div>
    </div>
  );
};
