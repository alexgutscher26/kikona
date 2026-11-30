import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import './AgentUsageCard.css';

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
    <section className={`agent-usage-card ${className}`.trim()} data-theme={theme} data-working={working} style={style}>
      <div className="agent-usage-card__card">
        <div className="agent-usage-card__main">
          <header className="agent-usage-card__header">
            <span className="agent-usage-card__avatar" aria-hidden="true">
              <svg viewBox="0 0 40 40" role="presentation">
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

            <h3 className="agent-usage-card__title">{title}</h3>

            <div className="agent-usage-card__controls">
              <span className="agent-usage-card__status" aria-hidden={!working}>
                <span className="agent-usage-card__status-dots">
                  <i />
                  <i />
                  <i />
                </span>
                Working
              </span>
              <button
                type="button"
                className="agent-usage-card__toggle"
                onClick={toggleWorking}
                aria-label={working ? 'Pause agent' : 'Start agent'}
                aria-pressed={working}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path className="agent-usage-card__icon-play" d="M9 6.6v10.8L17.4 12 9 6.6Z" />
                  <g className="agent-usage-card__icon-pause">
                    <rect x="8.2" y="6.8" width="2.7" height="10.4" rx="1.2" />
                    <rect x="13.1" y="6.8" width="2.7" height="10.4" rx="1.2" />
                  </g>
                </svg>
              </button>
            </div>
          </header>

          <p className="agent-usage-card__description">{description}</p>

          <div
            className="agent-usage-card__segments"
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
                <span key={index} className="agent-usage-card__segment">
                  <span className="agent-usage-card__segment-fill" style={{ width: `${fill}%` }} />
                </span>
              );
            })}
          </div>

          <div className="agent-usage-card__meta">
            <span className="agent-usage-card__hours">
              <strong>{hours.toFixed(1)}</strong>
              <span> / {total}h</span>
            </span>
            <span className="agent-usage-card__reset">{resetLabel}</span>
          </div>
        </div>

        <div className="agent-usage-card__breakdown">
          <div className="agent-usage-card__costs" data-open={expanded}>
            <div className="agent-usage-card__costs-inner" id="agent-usage-costs">
              <ul className="agent-usage-card__cost-list">
                {items.map((item, index) => (
                  <li className="agent-usage-card__cost-row" key={item?.id ?? index}>
                    <span className="agent-usage-card__cost-name">{item?.name}</span>
                    {item?.role ? <span className="agent-usage-card__cost-role">{item.role}</span> : null}
                    <span className="agent-usage-card__cost-price">
                      <strong>{formatMoney(item?.cost)}</strong>
                      <span> / h</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            className="agent-usage-card__breakdown-toggle"
            onClick={() => setExpanded(value => !value)}
            aria-expanded={expanded}
            aria-controls="agent-usage-costs"
          >
            <span className="agent-usage-card__breakdown-label">Cost Breakdown</span>
            <svg className="agent-usage-card__chevron" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
            </svg>
            <span className="agent-usage-card__breakdown-total">
              <strong>{formatMoney(hourlyTotal)}</strong>
              <span> / h</span>
            </span>
          </button>

          <span className="agent-usage-card__sr-only">{percent}% of the hourly quota used.</span>
        </div>
      </div>
    </section>
  );
};

export default AgentUsageCard;
