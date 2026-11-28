'use client';

import { useId, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';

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

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--um-card': '#14141a',
    '--um-sheen': 'radial-gradient(140% 120% at 0% 0%, rgba(129, 140, 248, 0.16), transparent 62%)',
    '--um-border': 'rgba(255, 255, 255, 0.09)',
    '--um-ink': '#f4f4f5',
    '--um-muted': 'rgba(244, 244, 245, 0.56)',
    '--um-track': 'rgba(255, 255, 255, 0.07)',
    '--um-hover': 'rgba(255, 255, 255, 0.05)',
    '--um-active': 'rgba(255, 255, 255, 0.09)',
    '--um-ok': '#34d399',
    '--um-warn': '#fbbf24',
    '--um-danger': '#fb7185',
    '--um-shadow': '0 30px 60px -34px rgba(0, 0, 0, 0.85)'
  },
  light: {
    '--um-card': '#ffffff',
    '--um-sheen': 'radial-gradient(140% 120% at 0% 0%, rgba(99, 102, 241, 0.1), transparent 62%)',
    '--um-border': 'rgba(24, 24, 27, 0.1)',
    '--um-ink': '#18181b',
    '--um-muted': 'rgba(24, 24, 27, 0.58)',
    '--um-track': 'rgba(24, 24, 27, 0.07)',
    '--um-hover': 'rgba(24, 24, 27, 0.045)',
    '--um-active': 'rgba(24, 24, 27, 0.075)',
    '--um-ok': '#059669',
    '--um-warn': '#b45309',
    '--um-danger': '#be123c',
    '--um-shadow': '0 26px 54px -32px rgba(24, 24, 27, 0.32)'
  }
};

const STATUS_TONES = {
  ok: {
    border: 'color-mix(in srgb, var(--um-ok) 26%, transparent)',
    background: 'color-mix(in srgb, var(--um-ok) 12%, transparent)',
    color: 'color-mix(in srgb, var(--um-ok) 72%, var(--um-ink))'
  },
  warn: {
    border: 'color-mix(in srgb, var(--um-warn) 30%, transparent)',
    background: 'color-mix(in srgb, var(--um-warn) 14%, transparent)',
    color: 'color-mix(in srgb, var(--um-warn) 78%, var(--um-ink))'
  },
  over: {
    border: 'color-mix(in srgb, var(--um-danger) 34%, transparent)',
    background: 'color-mix(in srgb, var(--um-danger) 16%, transparent)',
    color: 'color-mix(in srgb, var(--um-danger) 82%, var(--um-ink))'
  }
};

const KEYFRAMES = `@keyframes um-grow { from { transform: scaleX(.2); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .um-seg { animation: none !important } }`;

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
  const tokens = THEMES[theme] || THEMES.dark;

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
  const tone = STATUS_TONES[status];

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

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const group = event.currentTarget.closest('.um-legend');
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

  const swatchStyle = (color: string): CSSProperties => ({
    background: color,
    boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 14%, transparent)`
  });

  return (
    <div
      className={`relative grid w-full max-w-[460px] gap-3.5 rounded-[18px] border p-5 text-left text-[13px] leading-[1.4] text-[color:var(--um-ink)] shadow-[var(--um-shadow)] [-webkit-tap-highlight-color:transparent] ${className}`.trim()}
      data-variant={variant}
      data-status={status}
      style={{ ...tokens, background: `${tokens['--um-sheen']}, ${tokens['--um-card']}`, ...style } as CSSProperties}
      role="group"
      aria-labelledby={titleId}
    >
      <style>{KEYFRAMES}</style>

      <div className="flex items-center justify-between gap-3">
        <h3 className="m-0 text-[13px] font-semibold tracking-[-0.006em] text-[color:var(--um-ink)]" id={titleId}>
          {label}
        </h3>
        <span
          className="inline-flex flex-none items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors duration-300"
          style={tone}
        >
          <span className="h-[5px] w-[5px] rounded-full bg-current" aria-hidden="true" />
          {statusText}
        </span>
      </div>

      <p className="m-0 -mt-1 flex flex-wrap items-baseline gap-[7px]">
        <span className="text-[27px] leading-[1.1] font-[650] tracking-[-0.03em] text-[color:var(--um-ink)] tabular-nums">
          {amount(used, unit, decimals)}
        </span>
        <span className="text-xs text-[color:var(--um-muted)]">of {amount(cap, unit, decimals)} used</span>
      </p>

      <div
        className="relative rounded-full bg-[var(--um-track)] p-0.5 shadow-[inset_0_1px_1px_rgba(0,0,0,0.12)]"
        role="img"
        aria-label={summary}
      >
        <div className="flex h-[11px] items-stretch gap-[3px] overflow-hidden rounded-full">
          {items.map((item, index) => {
            const fill =
              variant === 'gradient'
                ? `linear-gradient(90deg, color-mix(in srgb, ${item.color} 78%, white 8%), ${item.color} 45%, color-mix(in srgb, ${item.color} 74%, #6d28d9))`
                : `linear-gradient(180deg, color-mix(in srgb, ${item.color} 92%, white), color-mix(in srgb, ${item.color} 82%, black 8%))`;
            return (
              <span
                key={item.id}
                className="um-seg min-w-[3px] flex-[0_1_auto] origin-left rounded-[3px] transition-[width,opacity,filter,transform] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{
                  width: share(item.value),
                  background: fill,
                  animation: `um-grow 620ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 70}ms both`,
                  opacity: focused && focused !== item.id ? 0.32 : 1,
                  filter: focused && focused !== item.id ? 'saturate(0.6)' : undefined
                }}
              />
            );
          })}
          {free > 0 ? (
            <span
              className="um-seg min-w-[3px] flex-[0_1_auto] origin-left rounded-[3px] bg-[color-mix(in_srgb,var(--um-ink)_12%,transparent)] transition-[width,opacity,filter,transform] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                width: share(free),
                animation: `um-grow 620ms cubic-bezier(0.22, 1, 0.36, 1) ${items.length * 70}ms both`,
                opacity: focused ? 0.32 : 1,
                filter: focused ? 'saturate(0.6)' : undefined
              }}
            />
          ) : null}
          {over > 0 ? (
            <span
              className="um-seg min-w-[3px] flex-[0_1_auto] origin-left rounded-[3px] transition-[width,opacity,filter,transform] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                width: share(over),
                background:
                  'repeating-linear-gradient(-45deg, color-mix(in srgb, var(--um-danger) 92%, transparent) 0 4px, color-mix(in srgb, var(--um-danger) 34%, transparent) 4px 8px)',
                animation: `um-grow 620ms cubic-bezier(0.22, 1, 0.36, 1) ${items.length * 70}ms both`
              }}
            />
          ) : null}
        </div>
      </div>

      {showLegend ? (
        <ul className="um-legend m-0 mt-0.5 grid list-none grid-cols-[repeat(auto-fit,minmax(108px,1fr))] gap-1.5 p-0">
          {items.map((item, index) => {
            const active = pinned === item.id;
            return (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  data-segment=""
                  aria-pressed={active}
                  aria-label={`${item.label}, ${amount(item.value, unit, decimals)}, ${percent(item.value)}% of the limit`}
                  className="grid w-full grid-cols-[7px_minmax(0,1fr)] grid-rows-[auto_auto] items-center gap-x-2 gap-y-px rounded-[10px] border border-transparent px-[9px] py-[7px] text-left font-[inherit] text-[color:var(--um-ink)] transition-[background-color,border-color,opacity] duration-150 hover:bg-[var(--um-hover)] focus-visible:border-[color:color-mix(in_srgb,var(--um-ink)_28%,transparent)] focus-visible:outline-none"
                  style={
                    active
                      ? {
                          borderColor: `color-mix(in srgb, ${item.color} 42%, transparent)`,
                          background: tokens['--um-active']
                        }
                      : undefined
                  }
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setPinned(current => (current === item.id ? null : item.id))}
                  onKeyDown={event => handleKeyDown(event, index)}
                >
                  <span
                    className="row-span-2 h-[7px] w-[7px] self-center rounded-full"
                    style={swatchStyle(item.color)}
                    aria-hidden="true"
                  />
                  <span className="overflow-hidden text-[11.5px] leading-tight font-medium text-ellipsis whitespace-nowrap text-[color:var(--um-muted)]">
                    {item.label}
                  </span>
                  <span className="text-xs leading-tight font-semibold whitespace-nowrap text-[color:var(--um-ink)] tabular-nums">
                    {amount(item.value, unit, decimals)}
                  </span>
                </button>
              </li>
            );
          })}

          <li className="min-w-0">
            <span className="grid w-full grid-cols-[7px_minmax(0,1fr)] grid-rows-[auto_auto] items-center gap-x-2 gap-y-px rounded-[10px] px-[9px] py-[7px] text-left text-[color:var(--um-ink)]">
              <span
                className="row-span-2 h-[7px] w-[7px] self-center rounded-full"
                style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--um-ink) 30%, transparent)' }}
                aria-hidden="true"
              />
              <span className="overflow-hidden text-[11.5px] leading-tight font-medium text-ellipsis whitespace-nowrap text-[color:var(--um-muted)]">
                {freeLabel}
              </span>
              <span className="text-xs leading-tight font-semibold whitespace-nowrap text-[color:var(--um-ink)] tabular-nums">
                {amount(free, unit, decimals)}
              </span>
            </span>
          </li>

          {over > 0 ? (
            <li className="min-w-0">
              <span className="grid w-full grid-cols-[7px_minmax(0,1fr)] grid-rows-[auto_auto] items-center gap-x-2 gap-y-px rounded-[10px] px-[9px] py-[7px] text-left text-[color:var(--um-ink)]">
                <span
                  className="row-span-2 h-[7px] w-[7px] self-center rounded-full"
                  style={swatchStyle('var(--um-danger)')}
                  aria-hidden="true"
                />
                <span className="overflow-hidden text-[11.5px] leading-tight font-medium text-ellipsis whitespace-nowrap text-[color:var(--um-muted)]">
                  {overLabel}
                </span>
                <span className="text-xs leading-tight font-semibold whitespace-nowrap text-[color:var(--um-ink)] tabular-nums">
                  {amount(over, unit, decimals)}
                </span>
              </span>
            </li>
          ) : null}
        </ul>
      ) : null}

      <span
        className="absolute h-px w-px overflow-hidden [clip-path:inset(50%)] whitespace-nowrap"
        role="status"
        aria-live="polite"
      >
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
