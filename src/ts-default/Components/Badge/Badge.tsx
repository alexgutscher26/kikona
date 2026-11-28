'use client';

import type { CSSProperties, ReactNode } from 'react';

import './Badge.css';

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
}: BadgeProps) => (
  <span
    className={`badge ${className}`.trim()}
    data-variant={variant}
    data-tone={tone}
    data-size={size}
    data-shape={shape}
    style={style}
  >
    {dot ? <span className="badge__dot" data-pulse={pulse} aria-hidden="true" /> : null}
    {icon ? (
      <span className="badge__icon" aria-hidden="true">
        {icon}
      </span>
    ) : null}
    <span className="badge__label">{children}</span>
  </span>
);

export default Badge;
