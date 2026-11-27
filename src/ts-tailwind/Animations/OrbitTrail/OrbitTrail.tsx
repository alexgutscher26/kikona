'use client';

import React from 'react';

export interface OrbitTrailProps {
  count?: number;
  size?: number;
  speed?: number;
  dotSize?: number;
  colors?: string[];
  glow?: boolean;
  paused?: boolean;
  className?: string;
}

const DEFAULT_COLORS = ['#f0a63c', '#8b5cf6', '#38bdf8', '#34d399', '#f472b6', '#facc15'];
const TRAIL = 10;

const KEYFRAMES = `@keyframes ot-spin{to{transform:rotate(360deg)}}
@keyframes ot-core{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.08);filter:brightness(1.12)}}`;

const DOT = [
  'absolute top-1/2 left-1/2 rounded-full',
  'w-[var(--ot-dot)] h-[var(--ot-dot)]',
  'mt-[calc(var(--ot-dot)/-2)] ml-[calc(var(--ot-dot)/-2)]',
  'bg-[var(--ot-color)] shadow-[0_0_8px_var(--ot-color)]',
  '[transform:rotate(calc(var(--ot-step)*-3.2deg))_translateX(var(--ot-radius))_scale(calc(1_-_var(--ot-step)*0.085))]',
  '[opacity:calc(1_-_var(--ot-step)*0.082)]'
].join(' ');

const OrbitTrail: React.FC<OrbitTrailProps> = ({
  count = 4,
  size = 340,
  speed = 9,
  dotSize = 6,
  colors = DEFAULT_COLORS,
  glow = true,
  paused = false,
  className = ''
}) => {
  const rings = Math.max(1, Math.min(6, Math.round(count)));
  const palette = Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS;

  return (
    <div
      className={`relative isolate inline-flex items-center justify-center pointer-events-none w-[var(--ot-size)] h-[var(--ot-size)] ${className}`}
      style={{ '--ot-size': `${size}px`, '--ot-dot': `${dotSize}px` } as React.CSSProperties}
      role="img"
      aria-label={`${rings} orbiting trails of light`}
    >
      <style>{KEYFRAMES}</style>
      <span
        className={`relative z-[2] rounded-full w-[calc(var(--ot-size)*0.13)] h-[calc(var(--ot-size)*0.13)] [background:radial-gradient(circle_at_34%_30%,#ffffff_0%,#d9d9e3_42%,#6f6f80_100%)] [box-shadow:inset_0_-3px_8px_rgb(0_0_0/0.35),0_0_0_1px_rgb(255_255_255/0.08)] ${
          paused ? '' : '[animation:ot-core_4.5s_ease-in-out_infinite]'
        }`}
        aria-hidden="true"
      >
        {glow ? (
          <span className="absolute -inset-[70%] -z-10 rounded-full [background:radial-gradient(circle,rgb(240_166_60/0.34)_0%,rgb(139_92_246/0.16)_42%,transparent_72%)] blur-[10px]" />
        ) : null}
      </span>
      {Array.from({ length: rings }, (_, ring) => {
        const radius = (size / 2) * (0.92 - ring * (0.62 / Math.max(1, rings - 1 || 1)));
        const color = palette[ring % palette.length];

        return (
          <span
            key={ring}
            className={`absolute inset-0 block [animation:ot-spin_var(--ot-duration)_linear_infinite] ${
              paused ? '[animation-play-state:paused]' : ''
            }`}
            style={
              {
                '--ot-radius': `${Math.round(radius)}px`,
                '--ot-duration': `${(speed * (1 + ring * 0.42)).toFixed(2)}s`,
                '--ot-color': color,
                animationDirection: ring % 2 === 0 ? 'normal' : 'reverse',
                animationDelay: `${(-ring * 1.7).toFixed(2)}s`
              } as React.CSSProperties
            }
            aria-hidden="true"
          >
            <span className="absolute top-1/2 left-1/2 rounded-full border [width:calc(var(--ot-radius)*2)] [height:calc(var(--ot-radius)*2)] [margin:calc(var(--ot-radius)*-1)_0_0_calc(var(--ot-radius)*-1)] [border-color:color-mix(in_srgb,var(--ot-color)_16%,transparent)]" />
            <span
              className="absolute inset-0 block [transform:rotate(var(--ot-angle))]"
              style={{ '--ot-angle': `${ring * 62}deg` } as React.CSSProperties}
            >
              {Array.from({ length: TRAIL }, (_, step) => (
                <i key={step} className={DOT} style={{ '--ot-step': step } as React.CSSProperties} />
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export default OrbitTrail;
