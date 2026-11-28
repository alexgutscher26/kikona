'use client';

import './Badge.css';

const Badge = ({
  children = 'Badge',
  variant = 'soft',
  tone = 'brand',
  size = 'md',
  shape = 'pill',
  dot = false,
  pulse = true,
  icon = null,
  className = '',
  style
}) => (
  <span
    className={`badge ${className}`.trim()}
    data-variant={variant}
    data-tone={tone}
    data-size={size}
    data-shape={shape}
    style={style}
  >
    {dot ? <span className="badge__dot" data-pulse={pulse} aria-hidden="true" /> : null}
    {icon ? (
      <span className="badge__icon" aria-hidden="true">
        {icon}
      </span>
    ) : null}
    <span className="badge__label">{children}</span>
  </span>
);

export default Badge;
