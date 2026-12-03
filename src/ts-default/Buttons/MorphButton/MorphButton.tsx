'use client';

import React, { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import './MorphButton.css';

export type MorphButtonSize = 'sm' | 'md' | 'lg';
export type MorphButtonState = 'idle' | 'loading' | 'success';

export interface MorphButtonProps {
  children?: ReactNode;
  loadingLabel?: ReactNode;
  successLabel?: ReactNode;
  size?: MorphButtonSize;
  radius?: number;
  background?: string;
  textColor?: string;
  accentColor?: string;
  loadingDuration?: number;
  successHold?: number;
  disabled?: boolean;
  onAction?: () => void;
  className?: string;
}

const PAD: Record<MorphButtonSize, number> = { sm: 16, md: 24, lg: 30 };

const MorphButton: React.FC<MorphButtonProps> = ({
  children = 'Generate',
  loadingLabel = 'Working',
  successLabel = 'Done',
  size = 'md',
  radius = 999,
  background = '#111118',
  textColor = '#f8fafc',
  accentColor = '#8b5cf6',
  loadingDuration = 1600,
  successHold = 1200,
  disabled = false,
  onAction,
  className = ''
}) => {
  const [state, setState] = useState<MorphButtonState>('idle');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    []
  );

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const inner = innerRef.current;
    if (!button || !inner) return undefined;
    const pad = PAD[size] ?? PAD.md;
    const sync = () => {
      button.style.width = `${inner.offsetWidth + pad * 2}px`;
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [size]);

  const handleClick = () => {
    if (disabled || state !== 'idle') return;
    setState('loading');
    timers.current.push(
      window.setTimeout(() => {
        setState('success');
        onAction?.();
        timers.current.push(window.setTimeout(() => setState('idle'), successHold));
      }, loadingDuration)
    );
  };

  const label = state === 'loading' ? loadingLabel : state === 'success' ? successLabel : children;

  const cssVars = {
    '--mb2-radius': `${radius}px`,
    '--mb2-bg': background,
    '--mb2-text': textColor,
    '--mb2-accent': accentColor
  } as CSSProperties;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-busy={state === 'loading'}
      className={`morph-button morph-button--${size}${className ? ` ${className}` : ''}`}
      data-state={state}
      style={cssVars}
      onClick={handleClick}
    >
      <span ref={innerRef} className="morph-button__inner" aria-live="polite">
        {state === 'loading' ? (
          <span className="morph-button__icon" aria-hidden="true">
            <span className="morph-button__spinner" />
          </span>
        ) : null}
        {state === 'success' ? (
          <span className="morph-button__icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <path
                className="morph-button__check"
                d="M3.2 8.4l3.1 3.1 6.5-6.9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
        <span className="morph-button__label">{label}</span>
      </span>
    </button>
  );
};

export default MorphButton;
