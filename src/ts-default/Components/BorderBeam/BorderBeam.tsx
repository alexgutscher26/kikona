'use client';

import { useMemo, type CSSProperties, type ReactNode } from 'react';
import './BorderBeam.css';

const WIDTHS = { line: 1, small: 1.5, large: 3 } as const;
const DEFAULT_COLORS = ['#b46bff', '#66d9ff', '#ff8ec9'];

export type BorderBeamSize = keyof typeof WIDTHS;
export type BorderBeamVariant = 'rotate' | 'pulse';

export interface BorderBeamProps {
  children?: ReactNode;
  className?: string;
  active?: boolean;
  size?: BorderBeamSize;
  variant?: BorderBeamVariant;
  colors?: string[];
  duration?: number;
  borderRadius?: number;
  glow?: boolean;
}

// A comet: transparent, the palette spread over most of a turn, then transparent again.
const toBeamGradient = (colors: string[]): string => {
  const palette = (Array.isArray(colors) ? colors.filter(Boolean) : []).slice(0, 6);
  const list = palette.length ? palette : ['#a855f7'];
  const start = 20;
  const span = 250;
  const stops = ['transparent 0deg'];

  list.forEach((color, index) => {
    const progress = list.length === 1 ? 0.5 : index / (list.length - 1);
    stops.push(`${color} ${Math.round(start + span * progress)}deg`);
  });

  stops.push(`transparent ${start + span + 40}deg`, 'transparent 360deg');
  return `conic-gradient(from 0deg, ${stops.join(', ')})`;
};

/**
 * An arc of light that rides the border of whatever it wraps.
 *
 * The arc is a conic gradient painted on an oversized layer inside a padded box, masked down to the
 * border strip, so it works on any aspect ratio without a canvas or per-frame JavaScript.
 */
const BorderBeam = ({
  children,
  className = '',
  active = true,
  size = 'line',
  variant = 'rotate',
  colors = DEFAULT_COLORS,
  duration = 6,
  borderRadius = 16,
  glow = true
}: BorderBeamProps) => {
  const gradient = useMemo(() => toBeamGradient(colors), [colors]);
  const beamSize: BorderBeamSize = size in WIDTHS ? size : 'line';
  const beamVariant: BorderBeamVariant = variant === 'pulse' ? 'pulse' : 'rotate';

  return (
    <div
      className={`border-beam border-beam--${beamSize} border-beam--${beamVariant}${glow ? ' border-beam--glow' : ''}${className ? ` ${className}` : ''}`}
      data-active={active ? 'true' : 'false'}
      style={
        {
          '--beam-radius': `${borderRadius}px`,
          '--beam-width': `${WIDTHS[beamSize]}px`,
          '--beam-duration': `${Math.max(0.4, duration)}s`,
          '--beam-gradient': gradient
        } as CSSProperties
      }
    >
      {glow && (
        <span className="border-beam__halo" aria-hidden="true">
          <span className="border-beam__arc" />
        </span>
      )}

      <span className="border-beam__ring" aria-hidden="true">
        <span className="border-beam__arc" />
      </span>

      <div className="border-beam__content">{children}</div>
    </div>
  );
};

export default BorderBeam;
