'use client';

import type { CSSProperties, ReactNode } from 'react';

export type BadgeVariant = 'soft' | 'outline' | 'solid' | 'gradient';
export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgeShape = 'pill' | 'rounded';

export interface BadgeProps {
  children?: ReactNode;
  variant?: BadgeVariant;
  tone?: BadgeTone;
  size?: BadgeSize;
  shape?: BadgeShape;
  dot?: boolean;
  pulse?: boolean;
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const TONES = {
  neutral: { accent: '#8b93a3', accent2: '#cbd2de', on: '#0b0d12' },
  brand: { accent: '#8b5cf6', accent2: '#e879f9', on: '#ffffff' },
  success: { accent: '#22c55e', accent2: '#14b8a6', on: '#04170d' },
  warning: { accent: '#f59e0b', accent2: '#fb923c', on: '#1b1204' },
  danger: { accent: '#ef4444', accent2: '#f97316', on: '#ffffff' },
  info: { accent: '#3b82f6', accent2: '#22d3ee', on: '#ffffff' }
};

const SIZES = {
  sm: { font: 11, padY: 3, padX: 8, dot: 5 },
  md: { font: 12, padY: 5, padX: 11, dot: 6 },
  lg: { font: 13.5, padY: 7, padX: 15, dot: 8 }
};

const KEYFRAMES =
  '@keyframes badge-ping { 0% { opacity: 0.55; transform: scale(1); } 70%, 100% { opacity: 0; transform: scale(2.4); } }';

const Badge = ({
  children = 'Badge',
  variant = 'soft',
  tone = 'brand',
  size = 'md',
  shape = 'pill',
  dot = false,
  pulse = true,
  icon = null,
  className = '',
  style
}: BadgeProps) => {
  const palette = TONES[tone] ?? TONES.brand;
  const metrics = SIZES[size] ?? SIZES.md;

  const look: CSSProperties =
    variant === 'solid'
      ? { background: palette.accent, borderColor: palette.accent, color: palette.on }
      : variant === 'outline'
        ? {
            background: 'transparent',
            borderColor: `color-mix(in srgb, ${palette.accent} 45%, transparent)`,
            color: `color-mix(in srgb, ${palette.accent} 85%, currentColor)`
          }
        : variant === 'gradient'
          ? {
              backgroundImage: `linear-gradient(110deg, ${palette.accent}, ${palette.accent2})`,
              borderColor: 'transparent',
              boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.22)',
              color: palette.on
            }
          : {
              background: `color-mix(in srgb, ${palette.accent} 14%, transparent)`,
              borderColor: `color-mix(in srgb, ${palette.accent} 26%, transparent)`,
              color: `color-mix(in srgb, ${palette.accent} 78%, currentColor)`
            };

  return (
    <span
      className={`inline-flex max-w-full items-center justify-center gap-[0.5em] border border-solid align-middle font-medium leading-[1.35] tracking-[0.005em] whitespace-nowrap transition-colors duration-200 ${className}`.trim()}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-shape={shape}
      style={{
        padding: `${metrics.padY}px ${metrics.padX}px`,
        borderRadius: shape === 'rounded' ? 8 : 999,
        fontSize: metrics.font,
        ...look,
        ...style
      }}
    >
      <style>{KEYFRAMES}</style>
      {dot ? (
        <span
          className="relative flex-none rounded-full"
          style={{ width: metrics.dot, height: metrics.dot, background: 'currentColor' }}
          aria-hidden="true"
        >
          {pulse ? (
            <span
              className="absolute inset-0 rounded-full motion-reduce:animate-none"
              style={{
                background: 'currentColor',
                animation: 'badge-ping 1.9s cubic-bezier(0, 0, 0.2, 1) infinite'
              }}
            />
          ) : null}
        </span>
      ) : null}
      {icon ? (
        <span
          className="inline-flex flex-none items-center justify-center text-[1.05em] [&>svg]:block [&>svg]:h-[1em] [&>svg]:w-[1em]"
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <span className="overflow-hidden text-ellipsis">{children}</span>
    </span>
  );
};

export default Badge;
