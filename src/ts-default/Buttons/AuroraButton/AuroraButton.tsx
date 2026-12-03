'use client';

import React, { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import './AuroraButton.css';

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
      className={`aurora-button aurora-button--${size}${className ? ` ${className}` : ''}`}
      data-glow={glow ? 'true' : undefined}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
    >
      <span className="aurora-button__aura" aria-hidden="true" />
      <span className="aurora-button__pointer" aria-hidden="true" />
      <span className="aurora-button__sheen" aria-hidden="true" />
      <span className="aurora-button__label">{children}</span>
      <span className="aurora-button__ripples" aria-hidden="true">
        {ripples.map(ripple => (
          <span
            key={ripple.id}
            className="aurora-button__ripple"
            style={{ left: `${ripple.x}%`, top: `${ripple.y}%` }}
          />
        ))}
      </span>
    </button>
  );
};

export default AuroraButton;
