'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import './MorphButton.css';

const PAD = { sm: 16, md: 24, lg: 30 };

export default function MorphButton({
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
}) {
  const [state, setState] = useState('idle');
  const buttonRef = useRef(null);
  const innerRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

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
      setTimeout(() => {
        setState('success');
        onAction?.();
        timers.current.push(setTimeout(() => setState('idle'), successHold));
      }, loadingDuration)
    );
  };

  const label = state === 'loading' ? loadingLabel : state === 'success' ? successLabel : children;

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-busy={state === 'loading'}
      className={`morph-button morph-button--${size}${className ? ` ${className}` : ''}`}
      data-state={state}
      style={{
        '--mb2-radius': `${radius}px`,
        '--mb2-bg': background,
        '--mb2-text': textColor,
        '--mb2-accent': accentColor
      }}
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
}
