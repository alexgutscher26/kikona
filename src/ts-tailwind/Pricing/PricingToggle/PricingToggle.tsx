'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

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

const STYLES = `
.pricing-toggle{--pgt-accent:#8b5cf6;--pgt-surface:#14161c;--pgt-panel:#1b1e26;--pgt-text:#f4f5f8;--pgt-muted:#969ba9;--pgt-line:rgba(255,255,255,.09);--pgt-shadow:0 30px 60px -34px rgba(0,0,0,.85)}
.pricing-toggle[data-theme='light']{--pgt-surface:#fff;--pgt-panel:#f3f4f8;--pgt-text:#15171c;--pgt-muted:#5f6474;--pgt-line:rgba(21,23,28,.1);--pgt-shadow:0 26px 52px -34px rgba(21,23,28,.35)}
.pricing-toggle__surface{animation:pricing-toggle-rise 520ms cubic-bezier(.22,1,.36,1) both}
.pricing-toggle__amount{animation:pricing-toggle-roll 420ms cubic-bezier(.22,1,.36,1) both}
.pricing-toggle__thumb{transition:transform 280ms cubic-bezier(.22,1,.36,1)}
.pricing-toggle__thumb[data-period='yearly']{transform:translateX(100%)}
.pricing-toggle__saving{opacity:0;transform:translateY(-4px) scale(.9);transition:opacity 240ms ease,transform 320ms cubic-bezier(.34,1.56,.64,1)}
.pricing-toggle__saving[data-visible='true']{opacity:1;transform:translateY(0) scale(1)}
.pricing-toggle__option:focus-visible{outline:2px solid var(--pgt-accent);outline-offset:2px}
@keyframes pricing-toggle-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes pricing-toggle-roll{from{opacity:0;transform:translateY(58%);filter:blur(4px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}
@media (prefers-reduced-motion: reduce){
  .pricing-toggle__surface,.pricing-toggle__amount{animation:none !important}
  .pricing-toggle__thumb,.pricing-toggle__saving{transition:none !important}
}
`;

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
      className={`pricing-toggle w-[min(100%,380px)] font-[inherit] text-[var(--pgt-text)] ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pgt-accent': accent, ...style } as CSSProperties}
      aria-labelledby={headingId}
    >
      <div
        className="pricing-toggle__surface flex flex-col gap-[18px] rounded-[22px] border border-[var(--pgt-line)] bg-[var(--pgt-surface)] px-[26px] pb-6 pt-[26px] shadow-[var(--pgt-shadow)]"
        style={{
          backgroundImage:
            'radial-gradient(130% 70% at 50% -20%, color-mix(in srgb, var(--pgt-accent) 14%, transparent), transparent 65%)'
        }}
      >
        <div className="flex items-center justify-between gap-2.5">
          <h3 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--pgt-muted)]" id={headingId}>
            {plan}
          </h3>
          <span
            className="pricing-toggle__saving rounded-full bg-[color-mix(in_srgb,var(--pgt-accent)_18%,transparent)] px-2.5 py-1 text-[10.5px] font-bold tracking-[0.03em] text-[color-mix(in_srgb,var(--pgt-accent)_82%,var(--pgt-text))]"
            data-visible={period === 'yearly' ? 'true' : 'false'}
          >
            {savingLabel}
          </span>
        </div>

        <p className="m-0 flex items-baseline gap-1.5 overflow-hidden">
          <span className="mt-[9px] self-start text-[22px] font-semibold text-[var(--pgt-muted)]">{currency}</span>
          <span
            className="pricing-toggle__amount inline-block text-[54px] font-bold leading-none tracking-[-0.045em] text-[var(--pgt-text)]"
            key={period}
          >
            {price}
          </span>
          <span className="text-[13.5px] text-[var(--pgt-muted)]">/ month</span>
        </p>

        <div
          className="relative grid grid-cols-2 rounded-[13px] border border-[var(--pgt-line)] bg-[var(--pgt-panel)] p-1"
          role="radiogroup"
          aria-label="Billing period"
        >
          <span
            className="pricing-toggle__thumb absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-[10px] bg-[color-mix(in_srgb,var(--pgt-accent)_22%,var(--pgt-surface))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--pgt-accent)_40%,transparent)]"
            data-period={period}
            aria-hidden="true"
          />
          <button
            type="button"
            role="radio"
            aria-checked={period === 'monthly'}
            className="pricing-toggle__option relative z-[1] h-[34px] rounded-[10px] border-0 bg-transparent text-[12.5px] font-semibold text-[var(--pgt-muted)] transition-colors aria-checked:text-[var(--pgt-text)]"
            onClick={() => select('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={period === 'yearly'}
            className="pricing-toggle__option relative z-[1] h-[34px] rounded-[10px] border-0 bg-transparent text-[12.5px] font-semibold text-[var(--pgt-muted)] transition-colors aria-checked:text-[var(--pgt-text)]"
            onClick={() => select('yearly')}
          >
            Yearly
          </button>
        </div>

        <p className="m-0 -mt-1.5 text-xs text-[var(--pgt-muted)]">
          {period === 'yearly' ? `${currency}${price * 12} billed once a year` : 'Billed every month, cancel anytime'}
        </p>
      </div>
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingToggle;
