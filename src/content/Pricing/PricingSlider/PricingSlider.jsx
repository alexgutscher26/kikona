'use client';

import { useEffect, useId, useState } from 'react';

import './PricingSlider.css';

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

const PricingSlider = ({
  plan = 'Team',
  basePrice = 29,
  perUnit = 6,
  maxUnits = 50,
  defaultUnits = 10,
  unitLabel = 'seat',
  currency = '$',
  accent = '#8b5cf6',
  theme = 'auto',
  onChange,
  className = '',
  style = {}
}) => {
  const documentTheme = useDocumentTheme();
  const labelId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const limit = Math.max(2, Math.round(maxUnits));
  const [units, setUnits] = useState(clamp(Math.round(defaultUnits), 1, limit));
  const total = basePrice + perUnit * units;
  const progress = ((units - 1) / (limit - 1)) * 100;
  const plural = `${unitLabel}${units === 1 ? '' : 's'}`;

  const update = value => {
    const next = clamp(Math.round(Number(value)), 1, limit);
    setUnits(next);
    onChange?.({ units: next, total: basePrice + perUnit * next });
  };

  return (
    <section
      className={`pricing-slider ${className}`.trim()}
      data-theme={resolved}
      style={{ '--psl-accent': accent, '--psl-progress': `${progress}%`, ...style }}
      aria-labelledby={labelId}
    >
      <div className="pricing-slider__surface">
        <header className="pricing-slider__header">
          <h3 className="pricing-slider__plan" id={labelId}>
            {plan}
          </h3>
          <span className="pricing-slider__hint">Pay for what you use</span>
        </header>

        <p className="pricing-slider__total">
          <span className="pricing-slider__currency">{currency}</span>
          <span className="pricing-slider__amount" key={total}>
            {total}
          </span>
          <span className="pricing-slider__period">/ month</span>
        </p>

        <div className="pricing-slider__meta">
          <span className="pricing-slider__units">
            {units} {plural}
          </span>
          <span className="pricing-slider__rate">
            {currency}
            {perUnit} per {unitLabel}
          </span>
        </div>

        <input
          className="pricing-slider__input"
          type="range"
          min={1}
          max={limit}
          step={1}
          value={units}
          onChange={event => update(event.target.value)}
          aria-label={`Number of ${unitLabel}s`}
          aria-valuetext={`${units} ${plural}, ${currency}${total} per month`}
        />

        <div className="pricing-slider__scale" aria-hidden="true">
          <span>1</span>
          <span>{limit}</span>
        </div>

        <p className="pricing-slider__note">
          Includes a {currency}
          {basePrice} workspace fee, then {currency}
          {perUnit} for every {unitLabel}.
        </p>
      </div>
    </section>
  );
};

export default PricingSlider;
