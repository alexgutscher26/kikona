'use client';

import { useEffect, useId, useState } from 'react';

import './PricingCard.css';

const THEMES = ['auto', 'dark', 'light'];

/* The page theme lives on <html data-theme>; the card follows it unless a theme prop overrides it. */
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

const Check = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PricingCard = ({
  plan = 'Pro',
  price = 24,
  currency = '$',
  period = 'month',
  description = 'For teams that ship every week and need room to grow.',
  features = ['Unlimited projects', 'Custom domains', 'Priority support'],
  ctaLabel = 'Start free trial',
  badge = 'Most popular',
  featured = false,
  accent = '#8b5cf6',
  theme = 'auto',
  onSelect,
  className = '',
  style = {}
}) => {
  const documentTheme = useDocumentTheme();
  const headingId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const items = Array.isArray(features) ? features.filter(Boolean) : [];

  return (
    <section
      className={`pricing-card ${featured ? 'pricing-card--featured' : ''} ${className}`.trim()}
      data-theme={resolved}
      data-featured={featured ? 'true' : 'false'}
      style={{ '--pc-accent': accent, ...style }}
      aria-labelledby={headingId}
    >
      <div className="pricing-card__surface">
        {badge ? <span className="pricing-card__badge">{badge}</span> : null}
        <h3 className="pricing-card__plan" id={headingId}>
          {plan}
        </h3>
        <p className="pricing-card__description">{description}</p>
        <p className="pricing-card__price">
          <span className="pricing-card__currency">{currency}</span>
          <span className="pricing-card__amount">{price}</span>
          <span className="pricing-card__period">/ {period}</span>
        </p>
        <button type="button" className="pricing-card__cta" onClick={() => onSelect?.({ plan, price, period })}>
          <span>{ctaLabel}</span>
          <Arrow />
        </button>
        <ul className="pricing-card__features">
          {items.map((feature, index) => (
            <li key={feature} className="pricing-card__feature" style={{ '--pc-index': index }}>
              <span className="pricing-card__check">
                <Check />
              </span>
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default PricingCard;
