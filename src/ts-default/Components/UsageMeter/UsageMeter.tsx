'use client';

import { useId, useState } from 'react';
import type { CSSProperties } from 'react';

import './UsageMeter.css';

export interface UsageSegment {
  id: string;
  label: string;
  value: number;
  color?: string;
}

export interface UsageMeterProps {
  label?: string;
  segments?: UsageSegment[];
  limit?: number;
  unit?: string;
  decimals?: number;
  freeLabel?: string;
  overLabel?: string;
  warnAt?: number;
  variant?: 'segmented' | 'gradient';
  showLegend?: boolean;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

const PALETTE = ['#818cf8', '#2dd4bf', '#fbbf24', '#fb7185'];

const amount = (value: number, unit: string, decimals: number) => {
  const digits = Math.min(2, Math.max(0, Math.round(Number(decimals) || 0)));
  const text = Number(Number(value || 0).toFixed(digits)).toLocaleString('en-US', {
    maximumFractionDigits: digits
  });
  return unit ? `${text} ${unit}` : text;
};

const UsageMeter = ({
  label = 'Workspace storage',
  segments = [],
  limit = 50,
  unit = 'GB',
  decimals = 1,
  freeLabel = 'Free',
  overLabel = 'Over limit',
  warnAt = 0.9,
  variant = 'segmented',
  showLegend = true,
  theme = 'dark',
  className = '',
  style
}: UsageMeterProps) => {
  const titleId = useId();
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const items = (Array.isArray(segments) ? segments : []).map((segment, index) => ({
    id: String(segment?.id ?? index),
    label: String(segment?.label ?? `Segment ${index + 1}`),
    value: Math.max(0, Number(segment?.value) || 0),
    color: segment?.color || PALETTE[index % PALETTE.length]
  }));

  const cap = Math.max(0, Number(limit) || 0);
  const used = items.reduce((total, item) => total + item.value, 0);
  const free = Math.max(0, cap - used);
  const over = Math.max(0, used - cap);
  const scale = Math.max(cap, used) || 1;
  const ratio = cap > 0 ? used / cap : 1;
  const threshold = Math.min(1, Math.max(0, Number(warnAt) || 0.9));
  const status = over > 0 ? 'over' : ratio >= threshold ? 'warn' : 'ok';
  const focused = hovered ?? pinned;

  const percent = (value: number) => (cap > 0 ? Math.round((value / cap) * 100) : 100);
  const share = (value: number) => `${(value / scale) * 100}%`;

  const summary = [
    `${label}:`,
    ...items.map(item => `${item.label} ${amount(item.value, unit, decimals)}`),
    `${freeLabel} ${amount(free, unit, decimals)}`,
    over > 0 ? `${overLabel} ${amount(over, unit, decimals)}` : null,
    `of ${amount(cap, unit, decimals)}`
  ]
    .filter(Boolean)
    .join(', ');

  const statusText =
    over > 0
      ? `${amount(over, unit, decimals)} ${overLabel.toLowerCase()}`
      : status === 'warn'
        ? 'Almost full'
        : `${amount(free, unit, decimals)} free`;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const group = event.currentTarget.closest('.usage-meter__legend');
    const buttons = group ? Array.from(group.querySelectorAll<HTMLButtonElement>('[data-segment]')) : [];
    if (buttons.length < 2) return;
    let next: number | undefined;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    if (next === undefined) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setPinned(null);
      }
      return;
    }
    event.preventDefault();
    buttons[next].focus();
  };

  return (
    <div
      className={`usage-meter ${className}`.trim()}
      data-theme={theme}
      data-variant={variant}
      data-status={status}
      style={style}
      role="group"
      aria-labelledby={titleId}
    >
      <div className="usage-meter__head">
        <h3 className="usage-meter__title" id={titleId}>
          {label}
        </h3>
        <span className="usage-meter__status" data-status={status}>
          <span className="usage-meter__status-dot" aria-hidden="true" />
          {statusText}
        </span>
      </div>

      <p className="usage-meter__total">
        <span className="usage-meter__value">{amount(used, unit, decimals)}</span>
        <span className="usage-meter__limit">of {amount(cap, unit, decimals)} used</span>
      </p>

      <div className="usage-meter__bar" role="img" aria-label={summary}>
        <div className="usage-meter__track">
          {items.map((item, index) => (
            <span
              key={item.id}
              className="usage-meter__seg"
              data-dim={focused && focused !== item.id ? '' : undefined}
              style={
                {
                  '--um-color': item.color,
                  width: share(item.value),
                  animationDelay: `${index * 70}ms`
                } as CSSProperties
              }
            />
          ))}
          {free > 0 ? (
            <span
              className="usage-meter__seg usage-meter__seg--free"
              data-dim={focused ? '' : undefined}
              style={{ width: share(free), animationDelay: `${items.length * 70}ms` }}
            />
          ) : null}
          {over > 0 ? (
            <span
              className="usage-meter__seg usage-meter__seg--over"
              style={{ width: share(over), animationDelay: `${items.length * 70}ms` }}
            />
          ) : null}
        </div>
      </div>

      {showLegend ? (
        <ul className="usage-meter__legend" role="list">
          {items.map((item, index) => (
            <li key={item.id} className="usage-meter__legend-item">
              <button
                type="button"
                className="usage-meter__item"
                data-segment=""
                data-active={pinned === item.id ? '' : undefined}
                data-dim={focused && focused !== item.id ? '' : undefined}
                aria-pressed={pinned === item.id}
                aria-label={`${item.label}, ${amount(item.value, unit, decimals)}, ${percent(item.value)}% of the limit`}
                style={{ '--um-color': item.color } as CSSProperties}
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(item.id)}
                onBlur={() => setHovered(null)}
                onClick={() => setPinned(current => (current === item.id ? null : item.id))}
                onKeyDown={event => handleKeyDown(event, index)}
              >
                <span className="usage-meter__swatch" aria-hidden="true" />
                <span className="usage-meter__item-label">{item.label}</span>
                <span className="usage-meter__item-value">{amount(item.value, unit, decimals)}</span>
              </button>
            </li>
          ))}

          <li className="usage-meter__legend-item">
            <span className="usage-meter__item usage-meter__item--static" data-kind="free">
              <span className="usage-meter__swatch" aria-hidden="true" />
              <span className="usage-meter__item-label">{freeLabel}</span>
              <span className="usage-meter__item-value">{amount(free, unit, decimals)}</span>
            </span>
          </li>

          {over > 0 ? (
            <li className="usage-meter__legend-item">
              <span className="usage-meter__item usage-meter__item--static" data-kind="over">
                <span className="usage-meter__swatch" aria-hidden="true" />
                <span className="usage-meter__item-label">{overLabel}</span>
                <span className="usage-meter__item-value">{amount(over, unit, decimals)}</span>
              </span>
            </li>
          ) : null}
        </ul>
      ) : null}

      <span className="usage-meter__sr" role="status" aria-live="polite">
        {status === 'over'
          ? `${label} is ${amount(over, unit, decimals)} ${overLabel.toLowerCase()}`
          : status === 'warn'
            ? `${label} is almost full`
            : ''}
      </span>
    </div>
  );
};

export default UsageMeter;
