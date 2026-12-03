'use client';

import React, { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

export type AuroraButtonSize = 'sm' | 'md' | 'lg';

export interface AuroraButtonProps {
  children?: ReactNode;
  size?: AuroraButtonSize;
  radius?: number;
  colorA?: string;
  colorB?: string;
  colorC?: string;
  baseColor?: string;
  textColor?: string;
  speed?: number;
  glow?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

let rippleSeq = 0;

const SIZES: Record<AuroraButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-6 text-[15px]',
  lg: 'h-[52px] px-7 text-[17px]'
};

const STYLE = `
@keyframes ab-spin{to{transform:rotate(1turn)}}
@keyframes ab-ripple{from{transform:scale(.4);opacity:.9}to{transform:scale(14);opacity:0}}
@media (prefers-reduced-motion:reduce){
.ab-aura{animation:none!important;opacity:.4!important}
.ab-ripple{animation:none!important;opacity:0!important}
}`;

const AuroraButton: React.FC<AuroraButtonProps> = ({
  children = 'Aurora',
  size = 'md',
  radius = 999,
  colorA = '#8b5cf6',
  colorB = '#22d3ee',
  colorC = '#f472b6',
  baseColor = '#0b0b12',
  textColor = '#f8fafc',
  speed = 9,
  glow = true,
  disabled = false,
  onClick,
  className = ''
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    []
  );

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    button.style.setProperty('--ab-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    button.style.setProperty('--ab-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };

  const handlePointerLeave = () => {
    const button = buttonRef.current;
    if (!button) return;
    button.style.setProperty('--ab-x', '50%');
    button.style.setProperty('--ab-y', '50%');
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const button = buttonRef.current;
    if (button) {
      const rect = button.getBoundingClientRect();
      const keyboard = event.detail === 0;
      const id = ++rippleSeq;
      setRipples(list => [
        ...list,
        {
          id,
          x: keyboard ? 50 : ((event.clientX - rect.left) / rect.width) * 100,
          y: keyboard ? 50 : ((event.clientY - rect.top) / rect.height) * 100
        }
      ]);
      timers.current.push(
        window.setTimeout(() => setRipples(list => list.filter(ripple => ripple.id !== id)), 720)
      );
    }
    onClick?.(event);
  };

  const cssVars = {
    '--ab-radius': `${radius}px`,
    '--ab-a': colorA,
    '--ab-b': colorB,
    '--ab-c': colorC,
    '--ab-base': baseColor,
    '--ab-text': textColor,
    '--ab-speed': `${speed}s`
  } as CSSProperties;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      className={`group relative isolate inline-flex cursor-pointer touch-manipulation select-none items-center justify-center overflow-hidden border-0 font-semibold leading-none tracking-[0.01em] outline-none [-webkit-tap-highlight-color:transparent] [border-radius:var(--ab-radius)] [background:var(--ab-base)] [color:var(--ab-text)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.14),0_12px_30px_-14px_rgba(0,0,0,0.7)] [transition:transform_200ms_ease,box-shadow_300ms_ease] hover:-translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:[outline:2px_solid_color-mix(in_srgb,var(--ab-b)_80%,white)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--ab-text)] data-[glow=true]:hover:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.18),0_0_40px_-12px_var(--ab-a)] ${SIZES[size] || SIZES.md}${className ? ` ${className}` : ''}`}
      data-glow={glow ? 'true' : undefined}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
    >
      <style>{STYLE}</style>
      <span
        className="ab-aura pointer-events-none absolute z-0 opacity-50 blur-[22px] saturate-150 [animation:ab-spin_var(--ab-speed)_linear_infinite] [background:conic-gradient(from_0deg,var(--ab-a),var(--ab-b),var(--ab-c),var(--ab-a))] [inset:-60%] [transition:opacity_350ms_ease] group-hover:opacity-[0.82]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 [background:radial-gradient(220px_circle_at_var(--ab-x,50%)_var(--ab-y,50%),rgba(255,255,255,0.24),transparent_62%)] [transition:opacity_300ms_ease] group-hover:opacity-100"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-0 z-[2] mix-blend-overlay [background:linear-gradient(180deg,rgba(255,255,255,0.22),transparent_45%)]"
        aria-hidden="true"
      />
      <span className="relative z-[3] inline-flex items-center gap-2 whitespace-nowrap [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]">
        {children}
      </span>
      <span className="pointer-events-none absolute inset-0 z-[4]" aria-hidden="true">
        {ripples.map(ripple => (
          <span
            key={ripple.id}
            className="ab-ripple absolute -ml-1.5 -mt-1.5 h-3 w-3 rounded-full [animation:ab-ripple_700ms_ease-out_forwards] [background:radial-gradient(circle,rgba(255,255,255,0.7),transparent_70%)]"
            style={{ left: `${ripple.x}%`, top: `${ripple.y}%` }}
          />
        ))}
      </span>
    </button>
  );
};

export default AuroraButton;
