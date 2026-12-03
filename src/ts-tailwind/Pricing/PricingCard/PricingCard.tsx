'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

const THEMES = ['auto', 'dark', 'light'];

const STYLES = `
.pricing-card{--pc-accent:#8b5cf6;--pc-surface:#14161c;--pc-text:#f4f5f8;--pc-muted:#969ba9;--pc-line:rgba(255,255,255,.09);--pc-shadow:0 30px 60px -32px rgba(0,0,0,.85)}
.pricing-card[data-theme='light']{--pc-surface:#fff;--pc-text:#15171c;--pc-muted:#5f6474;--pc-line:rgba(21,23,28,.1);--pc-shadow:0 26px 48px -32px rgba(21,23,28,.35)}
.pricing-card__surface{animation:pricing-card-rise 520ms cubic-bezier(.22,1,.36,1) both;transition:transform 280ms cubic-bezier(.22,1,.36,1),border-color 280ms ease,box-shadow 280ms ease}
.pricing-card__feature{animation:pricing-card-fade 420ms ease both;animation-delay:calc(120ms + var(--pc-index,0) * 70ms)}
.pricing-card__cta:hover svg{transform:translateX(3px)}
.pricing-card__cta svg{transition:transform 200ms ease}
.pricing-card__cta:focus-visible{outline:2px solid var(--pc-accent);outline-offset:3px}
@keyframes pricing-card-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes pricing-card-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
  .pricing-card__surface,.pricing-card__feature{animation:none !important}
  .pricing-card__surface,.pricing-card__cta svg{transition:none !important}
}
`;

export interface PricingCardPlan {
  plan: string;
  price: number;
  period: string;
}

export interface PricingCardProps {
  plan?: string;
  price?: number;
  currency?: string;
  period?: string;
  description?: string;
  features?: string[];
  ctaLabel?: string;
  badge?: string;
  featured?: boolean;
  accent?: string;
  theme?: 'auto' | 'dark' | 'light';
  onSelect?: (plan: PricingCardPlan) => void;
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
}: PricingCardProps) => {
  const documentTheme = useDocumentTheme();
  const headingId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const items = Array.isArray(features) ? features.filter(Boolean) : [];

  return (
    <section
      className={`pricing-card w-[min(100%,344px)] font-[inherit] text-[var(--pc-text)] ${
        featured ? 'pricing-card--featured' : ''
      } ${className}`.trim()}
      data-theme={resolved}
      data-featured={featured ? 'true' : 'false'}
      style={{ '--pc-accent': accent, ...style } as CSSProperties}
      aria-labelledby={headingId}
    >
      <div
        className={`pricing-card__surface relative flex flex-col gap-3.5 rounded-[22px] border bg-[var(--pc-surface)] px-6 pb-6 pt-[26px] shadow-[var(--pc-shadow)] hover:-translate-y-1 ${
          featured
            ? 'border-[var(--pc-accent)] shadow-[var(--pc-shadow),0_0_0_1px_var(--pc-accent),0_24px_70px_-34px_var(--pc-accent)]'
            : 'border-[var(--pc-line)] hover:border-[var(--pc-accent)]'
        }`}
        style={
          {
            backgroundImage:
              'radial-gradient(140% 60% at 50% -12%, color-mix(in srgb, var(--pc-accent) 17%, transparent), transparent 62%)'
          } as CSSProperties
        }
      >
        {badge ? (
          <span className="absolute right-4 top-4 rounded-full bg-[color-mix(in_srgb,var(--pc-accent)_18%,transparent)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-[color-mix(in_srgb,var(--pc-accent)_82%,var(--pc-text))]">
            {badge}
          </span>
        ) : null}
        <h3 className="m-0 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--pc-muted)]" id={headingId}>
          {plan}
        </h3>
        <p className="m-0 text-[13px] leading-[1.55] text-[var(--pc-muted)]">{description}</p>
        <p className="m-0 flex items-baseline gap-1.5 py-0.5 text-[var(--pc-text)]">
          <span className="mt-[7px] self-start text-xl font-semibold text-[var(--pc-muted)]">{currency}</span>
          <span className="text-[46px] font-bold leading-none tracking-[-0.04em]">{price}</span>
          <span className="text-[13px] text-[var(--pc-muted)]">/ {period}</span>
        </p>
        <button
          type="button"
          className="pricing-card__cta mt-1 flex h-11 items-center justify-center gap-2 rounded-[13px] border border-[var(--pc-accent)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--pc-accent)_92%,#fff)_0%,color-mix(in_srgb,var(--pc-accent)_88%,#000)_100%)] text-[13.5px] font-semibold text-white shadow-[0_14px_26px_-16px_var(--pc-accent)] transition hover:brightness-110 active:scale-[0.985]"
          onClick={() => onSelect?.({ plan, price, period })}
        >
          <span>{ctaLabel}</span>
          <Arrow />
        </button>
        <ul className="m-0 mt-2 flex list-none flex-col gap-[9px] border-t border-[var(--pc-line)] pt-4">
          {items.map((feature, index) => (
            <li
              key={feature}
              className="pricing-card__feature flex items-center gap-[9px] text-[13px] leading-[1.4] text-[var(--pc-text)]"
              style={{ '--pc-index': index } as CSSProperties}
            >
              <span className="grid h-5 w-5 flex-none place-items-center rounded-full bg-[color-mix(in_srgb,var(--pc-accent)_20%,transparent)] text-[color-mix(in_srgb,var(--pc-accent)_88%,var(--pc-text))]">
                <Check />
              </span>
              {feature}
            </li>
          ))}
        </ul>
      </div>
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingCard;
