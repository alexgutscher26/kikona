'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

export type AgentUsageCostItem = {
  id?: string;
  name: string;
  role?: string;
  cost: number;
};

export interface AgentUsageCardProps {
  title?: string;
  description?: string;
  usedHours?: number;
  totalHours?: number;
  resetLabel?: string;
  costItems?: AgentUsageCostItem[];
  defaultWorking?: boolean;
  defaultExpanded?: boolean;
  onWorkingChange?: (working: boolean) => void;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

const SEGMENTS = 40;
const HOURS_PER_SECOND = 0.5;

const DEFAULT_COST_ITEMS: AgentUsageCostItem[] = [
  { id: 'llama', name: 'Llama 3.3 70B Quantized', role: 'Fast Classifier', cost: 0.45 },
  { id: 'h100', name: 'Dedicated H100 Cluster', role: 'Compute', cost: 0.55 },
  { id: 'telemetry', name: 'Realtime Telemetry Bus', role: 'Ingress Buffer', cost: 0.15 }
];

const THEMES = {
  dark: {
    '--auc-surface': '#161618',
    '--auc-raise': '#1b1b1e',
    '--auc-line': 'rgba(255, 255, 255, 0.09)',
    '--auc-ink': '#f4f4f6',
    '--auc-muted': '#8d8d96',
    '--auc-track': 'rgba(255, 255, 255, 0.13)',
    '--auc-fill': '#ffffff',
    '--auc-btn': '#2a2a2e',
    '--auc-btn-hover': '#37373d'
  },
  light: {
    '--auc-surface': '#ffffff',
    '--auc-raise': '#f7f8fb',
    '--auc-line': 'rgba(19, 19, 24, 0.09)',
    '--auc-ink': '#17171b',
    '--auc-muted': '#6a6a74',
    '--auc-track': 'rgba(19, 19, 24, 0.11)',
    '--auc-fill': '#17171b',
    '--auc-btn': '#f0f0f4',
    '--auc-btn-hover': '#e5e5ea'
  }
};

const KEYFRAMES = `@keyframes auc-status-dot {
  0%, 70%, 100% { opacity: 0.25; transform: scale(0.8) }
  35% { opacity: 1; transform: scale(1) }
}
@keyframes auc-avatar {
  0%, 100% { transform: scale(1) rotate(0deg) }
  45% { transform: scale(1.06, 0.95) rotate(-3deg) }
  70% { transform: scale(0.97, 1.03) rotate(2deg) }
}`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const toNumber = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const formatMoney = (value: unknown) => `$${toNumber(value).toFixed(2)}`;

const AgentUsageCard = ({
  title = 'Site Reliability Agent',
  description = 'Autonomous incident mitigation and cluster telemetry.',
  usedHours = 185,
  totalHours = 320,
  resetLabel = 'Resets in 8 days',
  costItems = DEFAULT_COST_ITEMS,
  defaultWorking = false,
  defaultExpanded = false,
  onWorkingChange,
  theme = 'dark',
  className = '',
  style
}: AgentUsageCardProps) => {
  const gradientId = `agent-usage-avatar-${useId().replace(/[:]/g, '')}`;
  const total = Math.max(0, toNumber(totalHours));
  const initialHours = clamp(toNumber(usedHours), 0, total || Infinity);

  const [hours, setHours] = useState(initialHours);
  const [working, setWorking] = useState(defaultWorking);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hoursRef = useRef(initialHours);

  useEffect(() => {
    const next = clamp(toNumber(usedHours), 0, total || Infinity);
    hoursRef.current = next;
    setHours(next);
  }, [usedHours, total]);

  useEffect(() => {
    if (!working) return undefined;

    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = Math.min(5, (now - last) / 1000);
      last = now;

      const next = Math.min(total, hoursRef.current + delta * HOURS_PER_SECOND);
      hoursRef.current = next;
      setHours(next);
    }, 100);

    return () => window.clearInterval(timer);
  }, [working, total]);

  const toggleWorking = () => {
    const next = !working;
    setWorking(next);
    if (onWorkingChange) onWorkingChange(next);
  };

  const ratio = total > 0 ? clamp(hours / total, 0, 1) : 0;
  const items = Array.isArray(costItems) ? costItems : DEFAULT_COST_ITEMS;
  const hourlyTotal = items.reduce((sum, item) => sum + toNumber(item?.cost), 0);
  const percent = Math.round(ratio * 100);

  return (
    <section
      className={`relative flex w-full justify-center text-left text-[var(--auc-ink)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style }}
      data-working={working}
      aria-label={`${title} usage`}
    >
      <style>{KEYFRAMES}</style>

      <div className="w-full max-w-[560px] overflow-hidden rounded-[24px] border border-[var(--auc-line)] bg-[var(--auc-surface)]">
        <div className="px-5 pb-4 pt-[18px]">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`block size-[34px] flex-none [filter:drop-shadow(0_2px_6px_rgba(240,73,122,0.28))] [transform-origin:50%_75%] ${
                working ? '[animation:auc-avatar_2.6s_ease-in-out_infinite]' : ''
              }`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40" className="block size-full">
                <defs>
                  <radialGradient id={gradientId} cx="35%" cy="28%" r="80%">
                    <stop offset="0%" stopColor="#ffb3c7" />
                    <stop offset="55%" stopColor="#ff7fa3" />
                    <stop offset="100%" stopColor="#f0497a" />
                  </radialGradient>
                </defs>
                <path
                  d="M20 3.2c9.4 0 16.2 5.4 16.2 13.6 0 4.3-1.7 7.7-4.5 10.1 1 1.4 1.6 3 1.6 4.6 0 2.5-2 4.1-4.4 4.1-1.6 0-3-.6-4.2-1.7-1.4.4-2.9.6-4.7.6s-3.3-.2-4.7-.6c-1.2 1.1-2.6 1.7-4.2 1.7-2.4 0-4.4-1.6-4.4-4.1 0-1.6.6-3.2 1.6-4.6C4.5 24.5 3.8 21.1 3.8 16.8 3.8 8.6 10.6 3.2 20 3.2Z"
                  fill={`url(#${gradientId})`}
                />
                <ellipse cx="14.6" cy="17.4" rx="3.3" ry="2.5" fill="#ffe3ea" opacity="0.85" />
                <ellipse cx="25.4" cy="17.4" rx="3.3" ry="2.5" fill="#ffe3ea" opacity="0.85" />
                <path
                  d="M15.4 24.4c1.3 1.5 2.8 2.2 4.6 2.2s3.3-.7 4.6-2.2"
                  fill="none"
                  stroke="#6b1634"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            <h3 className="m-0 min-w-0 truncate text-[19px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--auc-ink)]">
              {title}
            </h3>

            <div className="ml-auto flex items-center gap-2">
              <span
                className={`items-center gap-1.5 rounded-full bg-[var(--auc-raise)] px-2.5 py-[5px] text-[10.5px] font-medium tracking-[0.01em] whitespace-nowrap text-[var(--auc-muted)] ${
                  working ? 'inline-flex' : 'hidden'
                }`}
                aria-hidden={!working}
              >
                <span className="inline-flex items-center gap-[2px]">
                  {[0, 1, 2].map(index => (
                    <i
                      key={index}
                      className="block size-[3px] rounded-full bg-current [animation:auc-status-dot_1.2s_ease-in-out_infinite]"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    />
                  ))}
                </span>
                Working
              </span>
              <button
                type="button"
                onClick={toggleWorking}
                aria-label={working ? 'Pause agent' : 'Start agent'}
                aria-pressed={working}
                className="grid size-9 cursor-pointer place-items-center rounded-full border-0 bg-[var(--auc-btn)] p-0 text-[var(--auc-ink)] transition-[background-color,transform] duration-150 hover:bg-[var(--auc-btn-hover)] active:scale-[0.94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa2ff]"
              >
                <svg viewBox="0 0 24 24" className="size-5 overflow-visible fill-current" aria-hidden="true">
                  <path
                    d="M9 6.6v10.8L17.4 12 9 6.6Z"
                    className={`transition-opacity duration-150 ${working ? 'opacity-0' : 'opacity-100'}`}
                  />
                  <g className={`transition-opacity duration-150 ${working ? 'opacity-100' : 'opacity-0'}`}>
                    <rect x="8.2" y="6.8" width="2.7" height="10.4" rx="1.2" />
                    <rect x="13.1" y="6.8" width="2.7" height="10.4" rx="1.2" />
                  </g>
                </svg>
              </button>
            </div>
          </div>

          <p className="mt-3 text-[13.5px] leading-[1.45] text-[var(--auc-muted)]">{description}</p>

          <div
            className="mt-3.5 flex gap-[3px]"
            role="progressbar"
            aria-label={`${title} usage`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Number(hours.toFixed(1))}
            aria-valuetext={`${hours.toFixed(1)} of ${total} hours used`}
          >
            {Array.from({ length: SEGMENTS }, (_, index) => {
              const fill = clamp(ratio * SEGMENTS - index, 0, 1) * 100;
              return (
                <span key={index} className="h-2 min-w-0 flex-1 overflow-hidden rounded-[3px] bg-[var(--auc-track)]">
                  <span
                    className="block h-full rounded-[2px] bg-[var(--auc-fill)] transition-[width] duration-[140ms] ease-linear"
                    style={{ width: `${fill}%` }}
                  />
                </span>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-baseline justify-between gap-3 text-xs text-[var(--auc-muted)]">
            <span className="tabular-nums">
              <strong className="font-semibold text-[var(--auc-ink)]">{hours.toFixed(1)}</strong>
              <span> / {total}h</span>
            </span>
            <span>{resetLabel}</span>
          </div>
        </div>

        <div>
          <div className="grid" style={{ gridTemplateRows: expanded ? '1fr' : '0fr' }}>
            <div
              className={`min-h-0 overflow-hidden ${expanded ? 'border-t border-[var(--auc-line)]' : ''}`}
              id="agent-usage-costs"
            >
              <ul className="m-0 list-none p-0">
                {items.map((item, index) => (
                  <li
                    key={item?.id ?? index}
                    className={`flex items-center gap-2 px-5 py-[13px] text-[13.5px] ${
                      index > 0 ? 'border-t border-[var(--auc-line)]' : ''
                    }`}
                  >
                    <span className="truncate font-semibold tracking-[-0.01em] text-[var(--auc-ink)]">
                      {item?.name}
                    </span>
                    {item?.role ? (
                      <span className="shrink-0 text-[10.5px] text-[var(--auc-muted)]">{item.role}</span>
                    ) : null}
                    <span className="ml-auto shrink-0 text-[10.5px] tabular-nums text-[var(--auc-muted)]">
                      <strong className="text-[13.5px] font-semibold text-[var(--auc-ink)]">
                        {formatMoney(item?.cost)}
                      </strong>
                      <span> / h</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded}
            aria-controls="agent-usage-costs"
            className="flex w-full cursor-pointer items-center gap-1.5 border-0 border-t border-[var(--auc-line)] bg-transparent px-5 py-3.5 text-left font-[inherit] text-[12.5px] text-[var(--auc-muted)] transition-colors duration-150 hover:bg-[var(--auc-raise)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa2ff]"
          >
            <span>Cost Breakdown</span>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={`size-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.32,0.72,0,1)] ${
                expanded ? 'rotate-180' : ''
              }`}
            >
              <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
            </svg>
            <span className="ml-auto text-[10.5px] tabular-nums">
              <strong className="text-[13.5px] font-semibold text-[var(--auc-ink)]">{formatMoney(hourlyTotal)}</strong>
              <span> / h</span>
            </span>
          </button>

          <span className="absolute m-[-1px] size-px overflow-hidden whitespace-nowrap border-0 p-0 [clip-path:inset(50%)]">
            {percent}% of the hourly quota used.
          </span>
        </div>
      </div>
    </section>
  );
};

export default AgentUsageCard;
