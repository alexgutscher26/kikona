'use client';

import { useEffect, useId, useState } from 'react';

import './PricingPanel.css';

const THEMES = ['auto', 'dark', 'light'];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const useDocumentTheme = () => {
  const [mode, setMode] = useState('dark');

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

const ICON_PATHS = {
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

const FeatureIcon = ({ name }) => (
  <svg
    className="pricing-panel__feature-icon"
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
    <path d={ICON_PATHS[name] || ICON_PATHS.check} />
  </svg>
);

const DEFAULT_FEATURES = [
  { label: 'Forever data retention', icon: 'retention' },
  { label: 'Public API', icon: 'api' },
  { label: 'Revenue analytics', icon: 'revenue' },
  { label: 'Ad-blocker bypass', icon: 'block' },
  { label: 'Profiles & journeys', icon: 'profiles' },
  { label: 'Unlimited websites', icon: 'sites' },
  { label: 'Priority human support', icon: 'support' },
  { label: 'Advanced bot detection', icon: 'bot' }
];

const DEFAULT_ADDON = {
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

/**
 * Plan card with a monthly/yearly toggle and an events slider, next to a done-for-you add-on card.
 *
 * @param {Object} props
 * @param {string} [props.plan] Plan name in the card header.
 * @param {string} [props.description] Sentence under the toggle.
 * @param {string} [props.monthlyLabel] Label of the monthly option.
 * @param {string} [props.yearlyLabel] Label of the yearly option.
 * @param {string} [props.yearlyNote] Note shown under the toggle while yearly is on.
 * @param {'monthly' | 'yearly'} [props.initialPeriod] Option selected on mount.
 * @param {string} [props.usageLabel] Noun above the usage slider.
 * @param {number} [props.usageMax] Highest value the slider can reach.
 * @param {number} [props.usageDefault] Value the slider starts on.
 * @param {string} [props.usageContact] Label shown next to the usage value at the maximum.
 * @param {Array<{ label: string, icon?: string }>} [props.features] Feature rows, two per line.
 * @param {string} [props.ctaLabel] Label of the plan button.
 * @param {{ title?: string, description?: string, note?: string, price?: string, features?: string[] }} [props.addon]
 *   Content of the second card. Pass an empty object or `null` to hide it.
 * @param {string} [props.accent] Any CSS colour: toggle, slider and buttons.
 * @param {'auto' | 'dark' | 'light'} [props.theme] Follows the page theme, or forces one of the two palettes.
 * @param {(period: 'monthly' | 'yearly') => void} [props.onPeriodChange] Called when the toggle changes.
 * @param {(value: number) => void} [props.onUsageChange] Called while the slider moves.
 * @param {() => void} [props.onPrimary] Called when the plan button is pressed.
 * @param {() => void} [props.onAddon] Called when the add-on button is pressed.
 * @param {string} [props.className] Extra classes for the root element.
 * @param {React.CSSProperties} [props.style] Inline styles for the root element.
 */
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
}) => {
  const documentTheme = useDocumentTheme();
  const labelId = useId();
  const usageId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const limit = Math.max(1000, Math.round(usageMax));
  const [yearly, setYearly] = useState(initialPeriod === 'yearly');
  const [usage, setUsage] = useState(clamp(Math.round(usageDefault), 0, limit));

  const period = yearly ? 'yearly' : 'monthly';
  const progress = (usage / limit) * 100;
  const formatted = `${new Intl.NumberFormat('en-US').format(usage)}${usage >= limit ? '+' : ''}`;
  const atLimit = usage >= limit;

  const changePeriod = nextYearly => {
    setYearly(nextYearly);
    onPeriodChange?.(nextYearly ? 'yearly' : 'monthly');
  };

  const changeUsage = value => {
    const next = clamp(Math.round(Number(value)), 0, limit);
    setUsage(next);
    onUsageChange?.(next);
  };

  return (
    <section
      className={`pricing-panel ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pp-accent': accent, ...style }}
      aria-labelledby={labelId}
    >
      <div className="pricing-panel__grid">
        <article className="pricing-panel__main">
          <header className="pricing-panel__head">
            <h3 className="pricing-panel__title" id={labelId}>
              <span className="pricing-panel__badge" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m10 8-4 4 4 4M14 8l4 4-4 4" />
                </svg>
              </span>
              {plan}
            </h3>

            <div className="pricing-panel__billing">
              <div className="pricing-panel__toggle" role="group" aria-label="Billing period">
                {[
                  { value: 'monthly', label: monthlyLabel },
                  { value: 'yearly', label: yearlyLabel }
                ].map(option => {
                  const active = option.value === period;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`pricing-panel__toggle-option${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => changePeriod(option.value === 'yearly')}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <span className="pricing-panel__saving" aria-live="polite">
                {yearly ? yearlyNote : ''}
              </span>
            </div>
          </header>

          <p className="pricing-panel__description">{description}</p>

          <div className="pricing-panel__usage">
            <div className="pricing-panel__usage-row">
              <p className="pricing-panel__usage-label" id={usageId}>
                <span className="pricing-panel__usage-keyword">{usageLabel}</span> per month
              </p>
              {atLimit && <span className="pricing-panel__usage-contact">{usageContact}</span>}
            </div>

            <p className="pricing-panel__usage-value" aria-live="polite" key={formatted}>
              {formatted}
            </p>

            <input
              className="pricing-panel__range"
              type="range"
              min={0}
              max={limit}
              step={Math.max(1, Math.round(limit / 100))}
              value={usage}
              style={{ '--pp-progress': `${progress}%` }}
              onChange={event => changeUsage(event.target.value)}
              aria-labelledby={usageId}
              aria-valuetext={`${formatted} ${usageLabel} per month`}
            />
          </div>

          <ul className="pricing-panel__features">
            {features.map(feature => (
              <li className="pricing-panel__feature" key={feature.label}>
                <FeatureIcon name={feature.icon} />
                <span>{feature.label}</span>
              </li>
            ))}
          </ul>

          <button type="button" className="pricing-panel__cta" onClick={onPrimary}>
            {ctaLabel}
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </button>
        </article>

        {addon && (
          <aside className="pricing-panel__addon">
            <header className="pricing-panel__addon-head">
              <span className="pricing-panel__addon-icon" aria-hidden="true">
                <FeatureIcon name="spark" />
              </span>
              <h3 className="pricing-panel__addon-title">{addon.title}</h3>
            </header>

            {addon.description && <p className="pricing-panel__addon-description">{addon.description}</p>}
            {addon.note && <p className="pricing-panel__note">{addon.note}</p>}

            <ul className="pricing-panel__addon-features">
              {(addon.features || []).map(feature => (
                <li className="pricing-panel__feature" key={feature}>
                  <FeatureIcon name="check" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button type="button" className="pricing-panel__addon-cta" onClick={onAddon}>
              {addon.price}
              <svg
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 12a8 8 0 1 1-3.1-6.3M20 4v5h-5" />
              </svg>
            </button>
          </aside>
        )}
      </div>
    </section>
  );
};

export default PricingPanel;
