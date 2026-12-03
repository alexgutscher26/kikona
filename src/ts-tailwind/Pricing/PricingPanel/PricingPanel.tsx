'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

const THEMES = ['auto', 'dark', 'light'] as const;

const STYLES = `
.pricing-panel{--pp-accent:#38bdf8;--pp-surface:#12151c;--pp-panel:#171b25;--pp-line:rgba(255,255,255,.08);--pp-text:#f4f5f8;--pp-muted:#98a0b3;--pp-shadow:0 34px 70px -44px rgba(0,0,0,.85);--pp-progress:10%}
.pricing-panel[data-theme='light']{--pp-surface:#fff;--pp-panel:#f4f7fc;--pp-line:rgba(21,23,28,.09);--pp-text:#15171c;--pp-muted:#5f6474;--pp-shadow:0 30px 60px -40px rgba(21,23,28,.35)}
.pricing-panel__main,.pricing-panel__addon{border:1px solid transparent;background:linear-gradient(var(--pp-surface),var(--pp-surface)) padding-box,linear-gradient(160deg,color-mix(in srgb,var(--pp-accent) 42%,var(--pp-line)) 0%,var(--pp-line) 42%,var(--pp-line) 100%) border-box;box-shadow:var(--pp-shadow)}
.pricing-panel__main{background-image:radial-gradient(120% 90% at 0% 0%,color-mix(in srgb,var(--pp-accent) 16%,transparent),transparent 62%),radial-gradient(90% 70% at 100% 0%,color-mix(in srgb,var(--pp-accent) 6%,transparent),transparent 70%),linear-gradient(var(--pp-surface),var(--pp-surface)),linear-gradient(160deg,color-mix(in srgb,var(--pp-accent) 42%,var(--pp-line)) 0%,var(--pp-line) 42%,var(--pp-line) 100%);background-clip:padding-box,padding-box,padding-box,border-box;background-origin:border-box;animation:pricing-panel-rise 540ms cubic-bezier(.22,1,.36,1) both}
.pricing-panel__addon{background-image:radial-gradient(110% 80% at 100% 0%,color-mix(in srgb,var(--pp-accent) 9%,transparent),transparent 68%),linear-gradient(var(--pp-surface),var(--pp-surface)),linear-gradient(160deg,color-mix(in srgb,var(--pp-accent) 42%,var(--pp-line)) 0%,var(--pp-line) 42%,var(--pp-line) 100%);background-clip:padding-box,padding-box,border-box;background-origin:border-box;animation:pricing-panel-rise 540ms cubic-bezier(.22,1,.36,1) 90ms both}
.pricing-panel__toggle{box-shadow:inset 0 1px 0 color-mix(in srgb,var(--pp-text) 4%,transparent)}
.pricing-panel__toggle-option.is-active{background:color-mix(in srgb,var(--pp-accent) 16%,var(--pp-surface));color:var(--pp-text);box-shadow:0 1px 0 color-mix(in srgb,var(--pp-accent) 24%,transparent),0 8px 18px -14px rgba(0,0,0,.7)}
.pricing-panel__toggle-option:focus-visible,.pricing-panel__cta:focus-visible,.pricing-panel__addon-cta:focus-visible,.pricing-panel__range:focus-visible{outline:2px solid var(--pp-accent);outline-offset:2px}
.pricing-panel__saving{color:color-mix(in srgb,var(--pp-accent) 55%,var(--pp-muted))}
.pricing-panel__usage-value{animation:pricing-panel-tick 240ms ease both}
.pricing-panel__range{appearance:none;background:repeating-linear-gradient(90deg,transparent 0 29px,color-mix(in srgb,var(--pp-text) 22%,transparent) 29px 30px),linear-gradient(90deg,var(--pp-accent) 0%,var(--pp-accent) var(--pp-progress),color-mix(in srgb,var(--pp-accent) 20%,var(--pp-panel)) var(--pp-progress),color-mix(in srgb,var(--pp-accent) 20%,var(--pp-panel)) 100%);background-size:100% 26px}
.pricing-panel__range::-webkit-slider-thumb{appearance:none;width:22px;height:22px;border:2px solid var(--pp-accent);border-radius:50%;background:var(--pp-surface);box-shadow:0 0 0 4px color-mix(in srgb,var(--pp-accent) 18%,transparent),0 6px 16px color-mix(in srgb,var(--pp-accent) 38%,transparent);transition:transform 140ms ease}
.pricing-panel__range::-moz-range-thumb{width:20px;height:20px;border:2px solid var(--pp-accent);border-radius:50%;background:var(--pp-surface)}
.pricing-panel__range:hover::-webkit-slider-thumb{transform:scale(1.08)}
.pricing-panel__range:active::-webkit-slider-thumb{transform:scale(.97)}
.pricing-panel__cta{background:linear-gradient(180deg,color-mix(in srgb,var(--pp-accent) 88%,#fff) 0%,var(--pp-accent) 100%);box-shadow:0 14px 30px -16px color-mix(in srgb,var(--pp-accent) 65%,transparent)}
.pricing-panel__cta:hover{filter:brightness(1.06);transform:translateY(-1px);box-shadow:0 18px 34px -16px color-mix(in srgb,var(--pp-accent) 70%,transparent)}
.pricing-panel__cta:active{transform:translateY(0)}
.pricing-panel__note{border-left:2px solid color-mix(in srgb,var(--pp-accent) 65%,transparent);border-radius:4px 10px 10px 4px;color:color-mix(in srgb,var(--pp-accent) 70%,var(--pp-text));background:color-mix(in srgb,var(--pp-accent) 12%,transparent)}
.pricing-panel__addon-cta:hover{transform:translateY(-1px)}
@keyframes pricing-panel-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes pricing-panel-tick{from{opacity:.35;transform:translateY(14%)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
  .pricing-panel__main,.pricing-panel__addon,.pricing-panel__usage-value{animation:none !important}
  .pricing-panel__range::-webkit-slider-thumb,.pricing-panel__cta,.pricing-panel__addon-cta{transition:none !important}
}
`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type Theme = (typeof THEMES)[number];
type Period = 'monthly' | 'yearly';

export interface PricingPanelFeature {
  label: string;
  icon?: string;
}

export interface PricingPanelAddon {
  title?: string;
  description?: string;
  note?: string;
  price?: string;
  features?: string[];
}

export interface PricingPanelProps {
  plan?: string;
  description?: string;
  monthlyLabel?: string;
  yearlyLabel?: string;
  yearlyNote?: string;
  initialPeriod?: Period;
  usageLabel?: string;
  usageMax?: number;
  usageDefault?: number;
  usageContact?: string;
  features?: PricingPanelFeature[];
  ctaLabel?: string;
  addon?: PricingPanelAddon | null;
  accent?: string;
  theme?: Theme;
  onPeriodChange?: (period: Period) => void;
  onUsageChange?: (value: number) => void;
  onPrimary?: () => void;
  onAddon?: () => void;
  className?: string;
  style?: CSSProperties;
}

const useDocumentTheme = () => {
  const [mode, setMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const read = () => {
      const value = document.documentElement.dataset.theme;
      setMode(value === 'light' ? 'light' : 'dark');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  return mode;
};

const ICON_PATHS: Record<string, string> = {
  retention: 'M4 7h16M4 12h16M4 17h10',
  api: 'M13 3 6 14h5l-1 7 8-11h-5l1-7Z',
  revenue: 'M4 19V9m5 10V5m5 14v-7m5 7V8',
  block: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM6 6l12 12',
  profiles: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0',
  sites: 'M4 5h16v14H4ZM4 9h16M8 13h5',
  support: 'M12 20s-7-4.4-7-9a4.5 4.5 0 0 1 7-3.7A4.5 4.5 0 0 1 19 11c0 4.6-7 9-7 9Z',
  bot: 'M12 8v3m0 3h.01M5 8h14v10H5ZM9 4h6M3 12h2m14 0h2',
  check: 'm5 12.5 4 4 10-9',
  spark: 'M12 3v5m0 8v5M3 12h5m8 0h5M6.5 6.5l3 3m5 5 3 3m0-11-3 3m-5 5-3 3'
};

const FeatureIcon = ({ name }: { name?: string }) => (
  <svg
    className="mt-px flex-none text-[color-mix(in_srgb,var(--pp-accent)_40%,var(--pp-muted))]"
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ICON_PATHS[name ?? 'check'] ?? ICON_PATHS.check} />
  </svg>
);

const DEFAULT_FEATURES: PricingPanelFeature[] = [
  { label: 'Forever data retention', icon: 'retention' },
  { label: 'Public API', icon: 'api' },
  { label: 'Revenue analytics', icon: 'revenue' },
  { label: 'Ad-blocker bypass', icon: 'block' },
  { label: 'Profiles & journeys', icon: 'profiles' },
  { label: 'Unlimited websites', icon: 'sites' },
  { label: 'Priority human support', icon: 'support' },
  { label: 'Advanced bot detection', icon: 'bot' }
];

const DEFAULT_ADDON: PricingPanelAddon = {
  title: 'Done-for-you',
  description:
    'New to analytics? We can help you set Kinora up for your specific site or application and get you started in less than 24 hours.',
  note: 'Pro plan still required afterwards.',
  price: '$99 - Contact us',
  features: [
    'Integrate Kinora',
    'Set up vital custom events',
    'Configure core conversion funnels',
    'Explain how to best use Kinora to get the most out of it'
  ]
};

const PricingPanel = ({
  plan = 'Pro',
  description = 'A single plan built for businesses of all sizes, with no locked functionality or complicated tiers.',
  monthlyLabel = 'Monthly',
  yearlyLabel = 'Yearly',
  yearlyNote = '2 months free',
  initialPeriod = 'monthly',
  usageLabel = 'pageviews',
  usageMax = 20000000,
  usageDefault = 2000000,
  usageContact = 'Contact us',
  features = DEFAULT_FEATURES,
  ctaLabel = 'Start your free 7-day trial',
  addon = DEFAULT_ADDON,
  accent = '#38bdf8',
  theme = 'auto',
  onPeriodChange,
  onUsageChange,
  onPrimary,
  onAddon,
  className = '',
  style = {}
}: PricingPanelProps) => {
  const documentTheme = useDocumentTheme();
  const labelId = useId();
  const usageId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const limit = Math.max(1000, Math.round(usageMax));
  const [yearly, setYearly] = useState(initialPeriod === 'yearly');
  const [usage, setUsage] = useState(clamp(Math.round(usageDefault), 0, limit));

  const period: Period = yearly ? 'yearly' : 'monthly';
  const progress = (usage / limit) * 100;
  const formatted = `${new Intl.NumberFormat('en-US').format(usage)}${usage >= limit ? '+' : ''}`;
  const atLimit = usage >= limit;

  const changePeriod = (nextYearly: boolean) => {
    setYearly(nextYearly);
    onPeriodChange?.(nextYearly ? 'yearly' : 'monthly');
  };

  const changeUsage = (value: string | number) => {
    const next = clamp(Math.round(Number(value)), 0, limit);
    setUsage(next);
    onUsageChange?.(next);
  };

  return (
    <section
      className={`pricing-panel w-[min(100%,960px)] font-[inherit] text-[var(--pp-text)] ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pp-accent': accent, ...style } as CSSProperties}
      aria-labelledby={labelId}
    >
      <div className="grid items-start gap-[18px] min-[761px]:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)] max-[760px]:gap-3.5">
        <article className="pricing-panel__main flex flex-col gap-5 rounded-[26px] p-7 max-[760px]:rounded-[22px] max-[760px]:p-[22px]">
          <header className="flex flex-wrap items-start justify-between gap-3.5 max-[760px]:flex-col max-[760px]:items-stretch">
            <h3 className="m-0 flex items-center gap-2.5 text-[28px] font-bold leading-[1.1] tracking-[-0.035em]" id={labelId}>
              <span
                className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border border-[var(--pp-line)] bg-[var(--pp-panel)] text-[var(--pp-muted)]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m10 8-4 4 4 4M14 8l4 4-4 4" />
                </svg>
              </span>
              {plan}
            </h3>

            <div className="flex flex-col items-end gap-1.5 max-[760px]:items-start">
              <div
                className="pricing-panel__toggle inline-flex gap-0.5 rounded-xl border border-[var(--pp-line)] bg-[var(--pp-panel)] p-[3px]"
                role="group"
                aria-label="Billing period"
              >
                {[
                  { value: 'monthly' as const, label: monthlyLabel },
                  { value: 'yearly' as const, label: yearlyLabel }
                ].map(option => {
                  const active = option.value === period;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`pricing-panel__toggle-option rounded-[9px] border-0 bg-transparent px-[15px] py-[7px] text-[13px] font-semibold transition-all duration-[180ms] ${
                        active ? 'is-active' : 'text-[var(--pp-muted)] hover:text-[var(--pp-text)]'
                      }`}
                      aria-pressed={active}
                      onClick={() => changePeriod(option.value === 'yearly')}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <span className="pricing-panel__saving min-h-[15px] text-xs font-medium" aria-live="polite">
                {yearly ? yearlyNote : ''}
              </span>
            </div>
          </header>

          <p className="m-0 max-w-[36ch] text-[14.5px] leading-[1.65] text-[var(--pp-muted)]">{description}</p>

          <div className="mt-0.5 flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="m-0 text-[13px] text-[var(--pp-muted)]" id={usageId}>
                <span className="text-[var(--pp-text)] underline decoration-[color-mix(in_srgb,var(--pp-accent)_60%,transparent)] decoration-dotted underline-offset-[5px]">
                  {usageLabel}
                </span>{' '}
                per month
              </p>
              {atLimit && (
                <span className="text-[13px] font-medium text-[var(--pp-muted)]">{usageContact}</span>
              )}
            </div>

            <p
              className="pricing-panel__usage-value m-0 text-[36px] font-bold leading-none tracking-[-0.045em] tabular-nums max-[760px]:text-[32px] max-[420px]:text-[28px]"
              aria-live="polite"
              key={formatted}
            >
              {formatted}
            </p>

            <input
              className="pricing-panel__range mt-0.5 h-[26px] w-full cursor-pointer rounded-full"
              type="range"
              min={0}
              max={limit}
              step={Math.max(1, Math.round(limit / 100))}
              value={usage}
              style={{ '--pp-progress': `${progress}%` } as CSSProperties}
              onChange={event => changeUsage(event.target.value)}
              aria-labelledby={usageId}
              aria-valuetext={`${formatted} ${usageLabel} per month`}
            />
          </div>

          <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-3 p-0 max-[760px]:grid-cols-1">
            {features.map(feature => (
              <li className="flex items-start gap-[9px] text-[13px] leading-[1.45] text-[var(--pp-muted)]" key={feature.label}>
                <FeatureIcon name={feature.icon} />
                <span>{feature.label}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="pricing-panel__cta mt-auto inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border-0 px-[18px] text-sm font-semibold tracking-[-0.01em] text-[#0b0d12] transition-all duration-150"
            onClick={onPrimary}
          >
            {ctaLabel}
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </button>
        </article>

        {addon && (
          <aside className="pricing-panel__addon flex flex-col justify-between gap-5 rounded-[26px] p-7 max-[760px]:rounded-[22px] max-[760px]:p-[22px]">
            <header className="flex items-center gap-2.5">
              <span
                className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-[color-mix(in_srgb,var(--pp-accent)_14%,transparent)] text-[var(--pp-accent)]"
                aria-hidden="true"
              >
                <FeatureIcon name="spark" />
              </span>
              <h3 className="m-0 text-xl font-bold tracking-[-0.025em]">{addon.title}</h3>
            </header>

            {addon.description && (
              <p className="m-0 text-[13.5px] leading-[1.65] text-[var(--pp-muted)]">{addon.description}</p>
            )}
            {addon.note && <p className="pricing-panel__note m-0 px-3 py-[9px] text-[12.5px] font-semibold">{addon.note}</p>}

            <ul className="m-0 grid list-none grid-cols-1 gap-[11px] p-0">
              {(addon.features || []).map(feature => (
                <li className="flex items-start gap-[9px] text-[13px] leading-[1.45] text-[var(--pp-muted)]" key={feature}>
                  <FeatureIcon name="check" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="pricing-panel__addon-cta mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--pp-line)] bg-[var(--pp-panel)] px-4 text-[13.5px] font-semibold text-[var(--pp-text)] transition-all duration-150 hover:border-[color-mix(in_srgb,var(--pp-accent)_45%,var(--pp-line))] hover:bg-[color-mix(in_srgb,var(--pp-accent)_9%,var(--pp-panel))]"
              onClick={onAddon}
            >
              {addon.price}
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-3.1-6.3M20 4v5h-5" />
              </svg>
            </button>
          </aside>
        )}
      </div>
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingPanel;
