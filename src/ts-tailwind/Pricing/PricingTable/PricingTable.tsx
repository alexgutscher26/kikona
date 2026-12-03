'use client';

import { Fragment, useEffect, useState, type CSSProperties } from 'react';

export interface PricingTablePlan {
  name: string;
  price: number;
  period?: string;
  featured?: boolean;
  features?: string[];
}

export interface PricingTableProps {
  plans?: PricingTablePlan[];
  currency?: string;
  ctaLabel?: string;
  accent?: string;
  theme?: 'auto' | 'dark' | 'light';
  onSelect?: (plan: PricingTablePlan) => void;
  className?: string;
  style?: CSSProperties;
}

const THEMES = ['auto', 'dark', 'light'];

const defaultPlans: PricingTablePlan[] = [
  {
    name: 'Starter',
    price: 0,
    period: 'month',
    features: ['3 projects', 'Community support', '1 GB storage']
  },
  {
    name: 'Pro',
    price: 24,
    period: 'month',
    featured: true,
    features: ['Unlimited projects', 'Custom domains', 'Priority support', '10 GB storage']
  },
  {
    name: 'Scale',
    price: 79,
    period: 'month',
    features: ['Unlimited projects', 'Custom domains', 'Priority support', '10 GB storage', 'SAML SSO', 'Audit log']
  }
];

const STYLES = `
.pricing-table{--pt-accent:#8b5cf6;--pt-surface:#14161c;--pt-panel:#181b22;--pt-text:#f4f5f8;--pt-muted:#969ba9;--pt-line:rgba(255,255,255,.08);--pt-shadow:0 32px 70px -40px rgba(0,0,0,.9)}
.pricing-table[data-theme='light']{--pt-surface:#fff;--pt-panel:#f6f6f9;--pt-text:#15171c;--pt-muted:#5f6474;--pt-line:rgba(21,23,28,.09);--pt-shadow:0 28px 60px -40px rgba(21,23,28,.35)}
.pricing-table__grid{animation:pricing-table-rise 540ms cubic-bezier(.22,1,.36,1) both}
.pricing-table__plan--featured{background:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,var(--pt-accent) 20%,transparent),transparent 70%),var(--pt-panel);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--pt-accent) 45%,transparent)}
.pricing-table__cell--featured{background:color-mix(in srgb,var(--pt-accent) 6%,transparent)}
.pricing-table__cell:hover{background:color-mix(in srgb,var(--pt-accent) 11%,transparent)}
.pricing-table__check{background:color-mix(in srgb,var(--pt-accent) 18%,transparent);color:color-mix(in srgb,var(--pt-accent) 88%,var(--pt-text));animation:pricing-table-pop 320ms cubic-bezier(.34,1.56,.64,1) both}
.pricing-table__cta:focus-visible{outline:2px solid var(--pt-accent);outline-offset:2px}
@keyframes pricing-table-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes pricing-table-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion: reduce){
  .pricing-table__grid,.pricing-table__check{animation:none !important}
  .pricing-table__cta{transition:none !important}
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

const Check = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PricingTable = ({
  plans = defaultPlans,
  currency = '$',
  ctaLabel = 'Choose plan',
  accent = '#8b5cf6',
  theme = 'auto',
  onSelect,
  className = '',
  style = {}
}: PricingTableProps) => {
  const documentTheme = useDocumentTheme();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const columns = (Array.isArray(plans) ? plans : defaultPlans).filter(Boolean).slice(0, 4);

  const rows: string[] = [];
  columns.forEach(plan => {
    (plan.features ?? []).forEach(feature => {
      if (!rows.includes(feature)) rows.push(feature);
    });
  });

  const includes = (plan: PricingTablePlan, feature: string) =>
    Array.isArray(plan.features) && plan.features.includes(feature);

  return (
    <section
      className={`pricing-table w-[min(100%,880px)] font-[inherit] text-[var(--pt-text)] ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pt-accent': accent, ...style } as CSSProperties}
      aria-label="Plan comparison"
    >
      <div className="overflow-x-auto rounded-[24px] p-0.5">
        <div
          className="pricing-table__grid grid min-w-[720px] overflow-hidden rounded-[22px] border border-[var(--pt-line)] bg-[var(--pt-surface)] shadow-[var(--pt-shadow)]"
          role="table"
          aria-label="Pricing plans"
          style={{ gridTemplateColumns: `minmax(120px, 1.1fr) repeat(${columns.length}, minmax(112px, 1fr))` }}
        >
          <div
            className="flex items-end bg-[var(--pt-panel)] p-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--pt-muted)]"
            role="rowheader"
          >
            Compare plans
          </div>
          {columns.map(plan => (
            <div
              key={plan.name}
              className={`pricing-table__plan relative flex flex-col gap-2 border-l border-[var(--pt-line)] bg-[var(--pt-panel)] px-3.5 pb-4 pt-3.5 ${
                plan.featured ? 'pricing-table__plan--featured' : ''
              }`.trim()}
              role="columnheader"
            >
              {plan.featured ? (
                <span className="self-start rounded-full bg-[color-mix(in_srgb,var(--pt-accent)_20%,transparent)] px-2 py-[3px] text-[9.5px] font-bold uppercase tracking-[0.08em] text-[color-mix(in_srgb,var(--pt-accent)_80%,var(--pt-text))]">
                  Recommended
                </span>
              ) : null}
              <h3 className="m-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pt-muted)]">
                {plan.name}
              </h3>
              <p className="m-0 mb-1.5 flex items-baseline gap-1">
                <span className="mt-[3px] self-start text-xs font-semibold text-[var(--pt-muted)]">{currency}</span>
                <span className="text-[26px] font-bold leading-none tracking-[-0.035em] text-[var(--pt-text)]">
                  {plan.price}
                </span>
                <span className="text-[11.5px] text-[var(--pt-muted)]">/{plan.period ?? 'month'}</span>
              </p>
              <button
                type="button"
                className={`pricing-table__cta mt-0.5 h-[34px] rounded-[10px] border text-xs font-semibold transition active:scale-[0.985] ${
                  plan.featured
                    ? 'border-[color-mix(in_srgb,var(--pt-accent)_70%,transparent)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--pt-accent)_92%,#fff),color-mix(in_srgb,var(--pt-accent)_88%,#000))] text-white shadow-[0_12px_24px_-16px_var(--pt-accent)] hover:brightness-110'
                    : 'border-[var(--pt-line)] bg-transparent text-[var(--pt-text)] hover:border-[var(--pt-accent)] hover:bg-[var(--pt-surface)]'
                }`}
                onClick={() => onSelect?.(plan)}
              >
                {ctaLabel}
              </button>
            </div>
          ))}

          {rows.map(row => (
            <Fragment key={row}>
              <div
                className="border-t border-[var(--pt-line)] px-5 py-[13px] text-[12.5px] leading-[1.35] text-[var(--pt-muted)]"
                role="rowheader"
              >
                {row}
              </div>
              {columns.map(plan => (
                <div
                  key={`${plan.name}-${row}`}
                  className={`pricing-table__cell grid place-items-center border-l border-t border-[var(--pt-line)] px-2.5 py-[13px] transition-colors duration-200 ${
                    plan.featured ? 'pricing-table__cell--featured' : ''
                  } ${includes(plan, row) ? '' : 'text-[var(--pt-muted)]'}`.trim()}
                  role="cell"
                  aria-label={`${plan.name}: ${includes(plan, row) ? 'included' : 'not included'}`}
                >
                  {includes(plan, row) ? (
                    <span className="pricing-table__check grid h-[22px] w-[22px] place-items-center rounded-full">
                      <Check />
                    </span>
                  ) : (
                    <span className="h-px w-2.5 rounded-sm bg-current opacity-60" aria-hidden="true" />
                  )}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingTable;
