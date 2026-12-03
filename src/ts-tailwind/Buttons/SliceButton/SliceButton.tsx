'use client';

import React, { type CSSProperties, type MouseEvent, type ReactNode } from 'react';

export type SliceButtonSize = 'sm' | 'md' | 'lg';

export interface SliceButtonProps {
  children?: ReactNode;
  size?: SliceButtonSize;
  radius?: number;
  background?: string;
  textColor?: string;
  accentColor?: string;
  arrow?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const SIZES: Record<SliceButtonSize, string> = {
  sm: 'h-9 text-[13px]',
  md: 'h-11 text-[15px]',
  lg: 'h-[52px] text-[17px]'
};

const PAD: Record<SliceButtonSize, string> = {
  sm: 'px-4',
  md: 'px-6',
  lg: 'px-7'
};

const Arrow = () => (
  <svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true">
    <path d="M2 7h9M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SliceButton: React.FC<SliceButtonProps> = ({
  children = 'Split',
  size = 'md',
  radius = 12,
  background = '#0b0b12',
  textColor = '#f8fafc',
  accentColor = '#c4b5fd',
  arrow = true,
  disabled = false,
  onClick,
  className = ''
}) => {
  const pad = PAD[size] || PAD.md;
  const cssVars = {
    '--sb-radius': `${radius}px`,
    '--sb-bg': background,
    '--sb-text': textColor,
    '--sb-accent': accentColor
  } as CSSProperties;

  const content = (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap ${pad}`}>
      {children}
      {arrow ? <Arrow /> : null}
    </span>
  );

  return (
    <button
      type="button"
      disabled={disabled}
      className={`group relative isolate inline-flex cursor-pointer touch-manipulation select-none items-center justify-center overflow-hidden border-0 font-semibold leading-none tracking-[0.01em] outline-none [-webkit-tap-highlight-color:transparent] [border-radius:var(--sb-radius)] [background:var(--sb-bg)] [color:var(--sb-text)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.08)] [transition:transform_200ms_ease,box-shadow_260ms_ease] hover:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.1),0_12px_28px_-16px_rgba(0,0,0,0.7)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:[outline:2px_solid_var(--sb-accent)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--sb-text)] ${SIZES[size] || SIZES.md}${className ? ` ${className}` : ''}`}
      style={cssVars}
      onClick={onClick}
    >
      <span
        className="pointer-events-none absolute left-[12%] right-[12%] top-1/2 z-[2] h-px origin-center scale-x-50 bg-[var(--sb-accent)] opacity-0 [transition:opacity_220ms_ease,transform_280ms_cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-[0.55]"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center [clip-path:inset(0_0_50%_0)] [transition:transform_280ms_cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1"
        aria-hidden="true"
      >
        {content}
      </span>
      <span
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center text-[var(--sb-accent)] [clip-path:inset(50%_0_0_0)] [transition:transform_280ms_cubic-bezier(0.22,1,0.36,1),color_200ms_ease] group-hover:translate-y-1 [&_svg]:[transition:transform_280ms_cubic-bezier(0.22,1,0.36,1)] group-hover:[&_svg]:translate-x-[3px]"
        aria-hidden="true"
      >
        {content}
      </span>
      <span className="inline-flex invisible" aria-hidden="true">
        {content}
      </span>
      <span className="absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]">{children}</span>
    </button>
  );
};

export default SliceButton;
