'use client';

import React, { type CSSProperties, type MouseEvent, type ReactNode } from 'react';

import './BeamButton.css';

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
      className={`beam-button beam-button--${size}${className ? ` ${className}` : ''}`}
      data-glow={glow ? 'true' : undefined}
      style={cssVars}
      onClick={onClick}
    >
      <span className="beam-button__beam" aria-hidden="true" />
      <span className="beam-button__fill" aria-hidden="true" />
      <span className="beam-button__label">{children}</span>
    </button>
  );
};

export default BeamButton;
