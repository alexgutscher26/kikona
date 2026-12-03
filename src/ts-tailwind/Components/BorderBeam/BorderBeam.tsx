'use client';

import { useMemo, type CSSProperties, type ReactNode } from 'react';

const WIDTHS = { line: 1, small: 1.5, large: 3 } as const;
const DEFAULT_COLORS = ['#b46bff', '#66d9ff', '#ff8ec9'];

const KEYFRAMES = `@keyframes border-beam-spin { to { transform: rotate(1turn); } }
@keyframes border-beam-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  [data-beam-arc], [data-beam-ring] { animation: none !important; }
}`;

const MASK: CSSProperties = {
  WebkitMaskImage: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  maskImage: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  maskComposite: 'exclude'
};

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
  const bleeding = WIDTHS[beamSize] * 7;
  const ringAnimation = 'border-beam-spin var(--beam-duration) linear infinite';
  const pulseAnimation = 'border-beam-pulse calc(var(--beam-duration) * 0.45) ease-in-out infinite';
  const playState: CSSProperties['animationPlayState'] = active ? 'running' : 'paused';

  const arc: CSSProperties = {
    position: 'absolute',
    inset: '-100%',
    backgroundImage: 'var(--beam-gradient)',
    animation: ringAnimation,
    animationPlayState: playState,
    willChange: 'transform'
  };
  const band: CSSProperties = { padding: 'var(--beam-width)', ...MASK };

  return (
    <div
      className={`relative isolate rounded-[var(--beam-radius)] ${className}`.trim()}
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
      <style>{KEYFRAMES}</style>

      {glow && (
        <span
          aria-hidden="true"
          data-beam-ring=""
          className="pointer-events-none absolute overflow-hidden"
          style={{
            ...band,
            inset: 'calc(-1 * var(--beam-width) * 7)',
            padding: 'calc(var(--beam-width) + var(--beam-width) * 7)',
            borderRadius: 'calc(var(--beam-radius) + var(--beam-width) * 7)',
            filter: `blur(${bleeding * 0.6}px) saturate(1.2)`,
            opacity: 0.55,
            animation: variant === 'pulse' ? pulseAnimation : undefined,
            animationPlayState: playState
          }}
        >
          <span data-beam-arc="" style={arc} />
        </span>
      )}

      <span
        aria-hidden="true"
        data-beam-ring=""
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
        style={{
          ...band,
          animation: variant === 'pulse' ? pulseAnimation : undefined,
          animationPlayState: playState
        }}
      >
        <span data-beam-arc="" style={arc} />
      </span>

      <div className="relative z-[1] rounded-[inherit]">{children}</div>
    </div>
  );
};

export default BorderBeam;
