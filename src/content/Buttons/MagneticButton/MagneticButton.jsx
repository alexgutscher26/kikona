'use client';

import { useEffect, useRef } from 'react';

import './MagneticButton.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function MagneticButton({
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
}) {
  const buttonRef = useRef(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const moveTo = (x, y) => {
    const button = buttonRef.current;
    if (!button) return;
    button.style.setProperty('--mb-x', `${x}px`);
    button.style.setProperty('--mb-y', `${y}px`);
    button.style.setProperty('--mb-lx', `${x * -0.5}px`);
    button.style.setProperty('--mb-ly', `${y * -0.5}px`);
  };

  const handlePointerMove = event => {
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

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      className={`magnetic-button magnetic-button--${size}${className ? ` ${className}` : ''}`}
      style={{
        '--mb-radius': `${radius}px`,
        '--mb-bg': background,
        '--mb-text': textColor,
        '--mb-hover': hoverBackground
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onBlur={reset}
      onClick={onClick}
    >
      <span className="magnetic-button__label">{children}</span>
    </button>
  );
}
