'use client';

import React, { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

export type MagneticButtonSize = 'sm' | 'md' | 'lg';

export interface MagneticButtonProps {
  children?: ReactNode;
  size?: MagneticButtonSize;
  radius?: number;
  strength?: number;
  background?: string;
  textColor?: string;
  hoverBackground?: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const SIZES: Record<MagneticButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-6 text-[15px]',
  lg: 'h-[52px] px-7 text-[17px]'
};

const MagneticButton: React.FC<MagneticButtonProps> = ({
  children = 'Magnetic',
  size = 'md',
  radius = 14,
  strength = 18,
  background = '#f8fafc',
  textColor = '#0b0b12',
  hoverBackground = '#ffffff',
  disabled = false,
  onClick,
  className = ''
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const moveTo = (x: number, y: number) => {
    const button = buttonRef.current;
    if (!button) return;
    button.style.setProperty('--mb-x', `${x}px`);
    button.style.setProperty('--mb-y', `${y}px`);
    button.style.setProperty('--mb-lx', `${x * -0.5}px`);
    button.style.setProperty('--mb-ly', `${y * -0.5}px`);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button || disabled || event.pointerType === 'touch') return;
    const rect = button.getBoundingClientRect();
    const x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1) * strength;
    const y = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1) * strength;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => moveTo(x, y));
  };

  const reset = () => {
    cancelAnimationFrame(frame.current);
    moveTo(0, 0);
  };

  const cssVars = {
    '--mb-radius': `${radius}px`,
    '--mb-bg': background,
    '--mb-text': textColor,
    '--mb-hover': hoverBackground
  } as CSSProperties;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      className={`inline-flex cursor-pointer touch-manipulation select-none items-center justify-center border-0 font-semibold leading-none tracking-[0.01em] outline-none [-webkit-tap-highlight-color:transparent] [border-radius:var(--mb-radius)] [background:var(--mb-bg)] [color:var(--mb-text)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.6),0_10px_26px_-14px_rgba(0,0,0,0.55)] [transform:translate3d(var(--mb-x),var(--mb-y),0)_scale(var(--mb-s))] [transition:transform_260ms_cubic-bezier(0.22,1,0.36,1),background-color_200ms_ease,box-shadow_260ms_ease] [will-change:transform] hover:[background:var(--mb-hover)] hover:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.7),0_16px_32px_-16px_rgba(0,0,0,0.6)] active:[--mb-s:0.96] disabled:pointer-events-none disabled:opacity-50 focus-visible:[outline:2px_solid_var(--mb-text)] focus-visible:outline-offset-[3px] contrast-more:[outline:1px_solid_var(--mb-text)] ${SIZES[size] || SIZES.md}${className ? ` ${className}` : ''}`}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-2 whitespace-nowrap [transform:translate3d(var(--mb-lx),var(--mb-ly),0)] [transition:transform_260ms_cubic-bezier(0.22,1,0.36,1)] [will-change:transform]">
        {children}
      </span>
    </button>
  );
};

export default MagneticButton;
