'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

import './PricingStack.css';

const THEMES = ['auto', 'dark', 'light'];

export interface PricingStackPlan {
  name: string;
  price: number;
  period?: string;
  featured?: boolean;
  features?: string[];
}

export interface PricingStackProps {
  plans?: PricingStackPlan[];
  currency?: string;
  accent?: string;
  theme?: 'auto' | 'dark' | 'light';
  onSelect?: (plan: PricingStackPlan) => void;
  className?: string;
  style?: CSSProperties;
}

const defaultPlans: PricingStackPlan[] = [
  {
    name: 'Solo',
    price: 9,
    period: 'month',
    features: ['1 project', 'Community support', 'Basic analytics']
  },
  {
    name: 'Studio',
    price: 29,
    period: 'month',
    featured: true,
    features: ['Unlimited projects', 'Client handoff', 'Priority support']
  },
  {
    name: 'Agency',
    price: 89,
    period: 'month',
    features: ['Team seats', 'White label', 'Dedicated manager']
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
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PricingStack = ({
  plans = defaultPlans,
  currency = '$',
  accent = '#8b5cf6',
  theme = 'auto',
  onSelect,
  className = '',
  style = {}
}: PricingStackProps) => {
  const documentTheme = useDocumentTheme();
  const deckId = useId();
  const safeTheme = THEMES.includes(theme) ? theme : 'auto';
  const resolved = safeTheme === 'auto' ? documentTheme : safeTheme;
  const cards = (Array.isArray(plans) ? plans : defaultPlans).filter(Boolean).slice(0, 3);
  const [active, setActive] = useState(cards.findIndex(plan => plan.featured));

  const choose = (plan: PricingStackPlan, index: number) => {
    setActive(index);
    onSelect?.(plan);
  };

  return (
    <section
      className={`pricing-stack ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pstack-accent': accent, ...style } as CSSProperties}
      aria-labelledby={deckId}
    >
      <h3 className="pricing-stack__title" id={deckId}>
        Pick a plan
      </h3>
      <ul className="pricing-stack__deck">
        {cards.map((plan, index) => {
          const featured = plan.featured ?? index === 1;
          return (
            <li key={plan.name} className="pricing-stack__item">
              <button
                type="button"
                className={`pricing-stack__card ${featured ? 'pricing-stack__card--featured' : ''} ${
                  active === index ? 'pricing-stack__card--selected' : ''
                }`.trim()}
                aria-pressed={active === index}
                onClick={() => choose(plan, index)}
              >
                <span className="pricing-stack__head">
                  <span className="pricing-stack__name">{plan.name}</span>
                  <span className="pricing-stack__mark" aria-hidden="true">
                    <Check />
                  </span>
                </span>
                <span className="pricing-stack__price">
                  <span className="pricing-stack__currency">{currency}</span>
                  {plan.price}
                  <span className="pricing-stack__period">/{plan.period ?? 'month'}</span>
                </span>
                <span className="pricing-stack__rule" />
                <span className="pricing-stack__features">
                  {(plan.features ?? []).slice(0, 3).map(feature => (
                    <span key={feature} className="pricing-stack__feature">
                      {feature}
                    </span>
                  ))}
                </span>
                <span className="pricing-stack__cta">
                  {active === index ? 'Selected' : `Choose ${plan.name}`}
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M5 12h13M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default PricingStack;
