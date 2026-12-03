'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

import './PricingToggle.css';

const THEMES = ['auto', 'dark', 'light'];
const PERIODS = ['monthly', 'yearly'];

export interface PricingToggleChange {
  period: 'monthly' | 'yearly';
  price: number;
}

export interface PricingToggleProps {
  plan?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  currency?: string;
  savingLabel?: string;
  initialPeriod?: 'monthly' | 'yearly';
  accent?: string;
  theme?: 'auto' | 'dark' | 'light';
  onChange?: (change: PricingToggleChange) => void;
  className?: string;
  style?: CSSProperties;
}

const useDocumentTheme = (): 'dark' | 'light' => {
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

const PricingToggle = ({
  plan = 'Pro',
  monthlyPrice = 19,
  yearlyPrice = 15,
  currency = '$',
  savingLabel = 'Save 20%',
  initialPeriod = 'monthly',
  accent = '#8b5cf6',
  theme = 'auto',
  onChange,
  className = '',
  style = {}
}: PricingToggleProps) => {
  const documentTheme = useDocumentTheme();
  const headingId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const [period, setPeriod] = useState<'monthly' | 'yearly'>(
    PERIODS.includes(initialPeriod) ? initialPeriod : 'monthly'
  );
  const price = period === 'monthly' ? monthlyPrice : yearlyPrice;

  const select = (next: 'monthly' | 'yearly') => {
    if (next === period) return;
    setPeriod(next);
    onChange?.({ period: next, price: next === 'monthly' ? monthlyPrice : yearlyPrice });
  };

  return (
    <section
      className={`pricing-toggle ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pgt-accent': accent, ...style } as CSSProperties}
      aria-labelledby={headingId}
    >
      <div className="pricing-toggle__surface">
        <div className="pricing-toggle__header">
          <h3 className="pricing-toggle__plan" id={headingId}>
            {plan}
          </h3>
          <span className="pricing-toggle__saving" data-visible={period === 'yearly' ? 'true' : 'false'}>
            {savingLabel}
          </span>
        </div>

        <p className="pricing-toggle__price">
          <span className="pricing-toggle__currency">{currency}</span>
          <span className="pricing-toggle__amount" key={period}>
            {price}
          </span>
          <span className="pricing-toggle__period">/ month</span>
        </p>

        <div className="pricing-toggle__switch" role="radiogroup" aria-label="Billing period">
          <span className="pricing-toggle__thumb" data-period={period} aria-hidden="true" />
          <button
            type="button"
            role="radio"
            aria-checked={period === 'monthly'}
            className="pricing-toggle__option"
            onClick={() => select('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={period === 'yearly'}
            className="pricing-toggle__option"
            onClick={() => select('yearly')}
          >
            Yearly
          </button>
        </div>

        <p className="pricing-toggle__note">
          {period === 'yearly' ? `${currency}${price * 12} billed once a year` : 'Billed every month, cancel anytime'}
        </p>
      </div>
    </section>
  );
};

export default PricingToggle;
