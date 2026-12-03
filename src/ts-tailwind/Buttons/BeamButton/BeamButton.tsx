'use client';

import React, { type CSSProperties, type MouseEvent, type ReactNode } from 'react';

export type BeamButtonSize = 'sm' | 'md' | 'lg';

export interface BeamButtonProps {
  children?: ReactNode;
  size?: BeamButtonSize;
  radius?: number;
  colorA?: string;
  colorB?: string;
  background?: string;
  textColor?: string;
  speed?: number;
  glow?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const SIZES: Record<BeamButtonSize, string> = {
  sm: 'h-9 text-[13px]',
  md: 'h-11 text-[15px]',
  lg: 'h-[52px] text-[17px]'
};

const LABEL_PAD: Record<BeamButtonSize, string> = {
  sm: 'px-3.5',
  md: 'px-[22px]',
  lg: 'px-7'
};

const STYLE = `
@keyframes bb-spin{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion:reduce){
.bb-beam{animation:none!important;background:linear-gradient(90deg,var(--bb-a),var(--bb-b))!important}
}`;

const BeamButton: React.FC<BeamButtonProps> = ({
  children = 'Beam',
  size = 'md',
  radius = 999,
  colorA = '#8b5cf6',
  colorB = '#22d3ee',
  background = '#0b0b12',
  textColor = '#f8fafc',
  speed = 3.2,
  glow = true,
  disabled = false,
  onClick,
  className = ''
}) => {
  const cssVars = {
    '--bb-radius': `${radius}px`,
    '--bb-a': colorA,
    '--bb-b': colorB,
    '--bb-bg': background,
    '--bb-text': textColor,
    '--bb-speed': `${speed}s`
  } as CSSProperties;

  return (
    <button
      type="button"
      disabled={disabled}
      className={`group relative isolate inline-grid cursor-pointer touch-manipulation select-none place-items-center overflow-hidden border-0 p-0.5 font-semibold leading-none tracking-[0.01em] outline-none [-webkit-tap-highlight-color:transparent] [border-radius:var(--bb-radius)] [background:color-mix(in_srgb,var(--bb-a)_24%,transparent)] [color:var(--bb-text)] [transition:transform_200ms_ease,box-shadow_320ms_ease] hover:-translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:[outline:2px_solid_var(--bb-b)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--bb-text)] data-[glow=true]:hover:[box-shadow:0_0_32px_-10px_color-mix(in_srgb,var(--bb-a)_80%,var(--bb-b))] ${SIZES[size] || SIZES.md}${className ? ` ${className}` : ''}`}
      data-glow={glow ? 'true' : undefined}
      style={cssVars}
      onClick={onClick}
    >
      <style>{STYLE}</style>
      <span
        className="bb-beam pointer-events-none absolute z-0 [animation:bb-spin_var(--bb-speed)_linear_infinite] [background:conic-gradient(from_0deg,transparent_0deg_20deg,var(--bb-a)_40deg,var(--bb-b)_80deg,transparent_120deg_200deg,var(--bb-a)_220deg,var(--bb-b)_260deg,transparent_300deg_360deg)] [inset:-150%]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute z-[1] [background:var(--bb-bg)] [border-radius:calc(var(--bb-radius)_-_2px)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.08)] [inset:2px]"
        aria-hidden="true"
      />
      <span
        className={`relative z-[2] inline-flex items-center gap-2 whitespace-nowrap ${LABEL_PAD[size] || LABEL_PAD.md}`}
      >
        {children}
      </span>
    </button>
  );
};

export default BeamButton;
