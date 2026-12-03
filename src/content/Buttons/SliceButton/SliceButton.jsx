'use client';

import './SliceButton.css';

const Arrow = () => (
  <svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true">
    <path d="M2 7h9M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function SliceButton({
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
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`slice-button slice-button--${size}${className ? ` ${className}` : ''}`}
      style={{
        '--sb-radius': `${radius}px`,
        '--sb-bg': background,
        '--sb-text': textColor,
        '--sb-accent': accentColor
      }}
      onClick={onClick}
    >
      <span className="slice-button__rule" aria-hidden="true" />
      <span className="slice-button__half slice-button__half--top" aria-hidden="true">
        <span className="slice-button__content">
          {children}
          {arrow ? <Arrow /> : null}
        </span>
      </span>
      <span className="slice-button__half slice-button__half--bottom" aria-hidden="true">
        <span className="slice-button__content">
          {children}
          {arrow ? <Arrow /> : null}
        </span>
      </span>
      <span className="slice-button__sizer" aria-hidden="true">
        <span className="slice-button__content">
          {children}
          {arrow ? <Arrow /> : null}
        </span>
      </span>
      <span className="slice-button__sr">{children}</span>
    </button>
  );
}
