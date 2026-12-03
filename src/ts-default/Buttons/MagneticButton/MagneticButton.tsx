'use client';

import React, { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import './MagneticButton.css';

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
      className={`magnetic-button magnetic-button--${size}${className ? ` ${className}` : ''}`}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
      onClick={onClick}
    >
      <span className="magnetic-button__label">{children}</span>
    </button>
  );
};

export default MagneticButton;
