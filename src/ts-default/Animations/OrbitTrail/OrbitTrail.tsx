'use client';

import React, { type CSSProperties } from 'react';

import './OrbitTrail.css';

export interface OrbitTrailProps {
  count?: number;
  size?: number;
  speed?: number;
  dotSize?: number;
  colors?: string[];
  glow?: boolean;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_COLORS = ['#f0a63c', '#8b5cf6', '#38bdf8', '#34d399', '#f472b6', '#facc15'];
const TRAIL = 10;

const OrbitTrail: React.FC<OrbitTrailProps> = ({
  count = 4,
  size = 340,
  speed = 9,
  dotSize = 6,
  colors = DEFAULT_COLORS,
  glow = true,
  paused = false,
  className = '',
  style
}) => {
  const rings = Math.max(1, Math.min(6, Math.round(count)));
  const palette = Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS;

  return (
    <div
      className={`orbit-trail${glow ? ' orbit-trail--glow' : ''}${paused ? ' orbit-trail--paused' : ''}${
        className ? ` ${className}` : ''
      }`}
      style={{ '--ot-size': `${size}px`, '--ot-dot': `${dotSize}px`, ...style } as CSSProperties}
      role="img"
      aria-label={`${rings} orbiting trails of light`}
    >
      <span className="orbit-trail__core" aria-hidden="true" />
      {Array.from({ length: rings }, (_, ring) => {
        const radius = (size / 2) * (0.92 - ring * (0.62 / Math.max(1, rings - 1 || 1)));
        const color = palette[ring % palette.length];

        return (
          <span
            key={ring}
            className="orbit-trail__ring"
            style={
              {
                '--ot-radius': `${Math.round(radius)}px`,
                '--ot-duration': `${(speed * (1 + ring * 0.42)).toFixed(2)}s`,
                '--ot-color': color,
                animationDirection: ring % 2 === 0 ? 'normal' : 'reverse',
                animationDelay: `${(-ring * 1.7).toFixed(2)}s`
              } as CSSProperties
            }
            aria-hidden="true"
          >
            <span className="orbit-trail__comet" style={{ '--ot-angle': `${ring * 62}deg` } as CSSProperties}>
              {Array.from({ length: TRAIL }, (_, step) => (
                <i key={step} style={{ '--ot-step': step } as CSSProperties} />
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export default OrbitTrail;
