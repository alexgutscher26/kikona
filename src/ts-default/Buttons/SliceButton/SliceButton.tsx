'use client';

import React, { type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import './SliceButton.css';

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
  const cssVars = {
    '--sb-radius': `${radius}px`,
    '--sb-bg': background,
    '--sb-text': textColor,
    '--sb-accent': accentColor
  } as CSSProperties;

  const content = (
    <span className="slice-button__content">
      {children}
      {arrow ? <Arrow /> : null}
    </span>
  );

  return (
    <button
      type="button"
      disabled={disabled}
      className={`slice-button slice-button--${size}${className ? ` ${className}` : ''}`}
      style={cssVars}
      onClick={onClick}
    >
      <span className="slice-button__rule" aria-hidden="true" />
      <span className="slice-button__half slice-button__half--top" aria-hidden="true">
        {content}
      </span>
      <span className="slice-button__half slice-button__half--bottom" aria-hidden="true">
        {content}
      </span>
      <span className="slice-button__sizer" aria-hidden="true">
        {content}
      </span>
      <span className="slice-button__sr">{children}</span>
    </button>
  );
};

export default SliceButton;
