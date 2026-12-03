'use client';

import './BeamButton.css';

export default function BeamButton({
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
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`beam-button beam-button--${size}${className ? ` ${className}` : ''}`}
      data-glow={glow ? 'true' : undefined}
      style={{
        '--bb-radius': `${radius}px`,
        '--bb-a': colorA,
        '--bb-b': colorB,
        '--bb-bg': background,
        '--bb-text': textColor,
        '--bb-speed': `${speed}s`
      }}
      onClick={onClick}
    >
      <span className="beam-button__beam" aria-hidden="true" />
      <span className="beam-button__fill" aria-hidden="true" />
      <span className="beam-button__label">{children}</span>
    </button>
  );
}
