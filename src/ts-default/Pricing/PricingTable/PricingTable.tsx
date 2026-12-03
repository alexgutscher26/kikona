'use client';

import { Fragment, useEffect, useState, type CSSProperties } from 'react';

import './PricingTable.css';

const THEMES = ['auto', 'dark', 'light'];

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
      className={`pricing-table ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pt-accent': accent, ...style } as CSSProperties}
      aria-label="Plan comparison"
    >
      <div className="pricing-table__scroll">
        <div
          className="pricing-table__grid"
          role="table"
          aria-label="Pricing plans"
          style={{ gridTemplateColumns: `minmax(120px, 1.1fr) repeat(${columns.length}, minmax(112px, 1fr))` }}
        >
          <div className="pricing-table__corner" role="rowheader">
            Compare plans
          </div>
          {columns.map(plan => (
            <div
              key={plan.name}
              className={`pricing-table__plan ${plan.featured ? 'pricing-table__plan--featured' : ''}`.trim()}
              role="columnheader"
            >
              {plan.featured ? <span className="pricing-table__badge">Recommended</span> : null}
              <h3 className="pricing-table__name">{plan.name}</h3>
              <p className="pricing-table__price">
                <span className="pricing-table__currency">{currency}</span>
                <span className="pricing-table__amount">{plan.price}</span>
                <span className="pricing-table__period">/{plan.period ?? 'month'}</span>
              </p>
              <button
                type="button"
                className={`pricing-table__cta ${plan.featured ? 'pricing-table__cta--solid' : ''}`.trim()}
                onClick={() => onSelect?.(plan)}
              >
                {ctaLabel}
              </button>
            </div>
          ))}

          {rows.map(row => (
            <Fragment key={row}>
              <div className="pricing-table__row-label" role="rowheader">
                {row}
              </div>
              {columns.map(plan => (
                <div
                  key={`${plan.name}-${row}`}
                  className={`pricing-table__cell ${plan.featured ? 'pricing-table__cell--featured' : ''} ${
                    includes(plan, row) ? '' : 'pricing-table__cell--off'
                  }`.trim()}
                  role="cell"
                  aria-label={`${plan.name}: ${includes(plan, row) ? 'included' : 'not included'}`}
                >
                  {includes(plan, row) ? (
                    <span className="pricing-table__check">
                      <Check />
                    </span>
                  ) : (
                    <span className="pricing-table__dash" aria-hidden="true" />
                  )}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingTable;
