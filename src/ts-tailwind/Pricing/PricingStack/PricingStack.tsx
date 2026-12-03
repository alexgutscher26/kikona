'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';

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

const STYLES = `
.pricing-stack{--pstack-accent:#8b5cf6;--pstack-surface:#14161c;--pstack-text:#f4f5f8;--pstack-muted:#969ba9;--pstack-line:rgba(255,255,255,.09);--pstack-shadow:0 30px 60px -30px rgba(0,0,0,.9)}
.pricing-stack[data-theme='light']{--pstack-surface:#fff;--pstack-text:#15171c;--pstack-muted:#5f6474;--pstack-line:rgba(21,23,28,.1);--pstack-shadow:0 26px 50px -30px rgba(21,23,28,.38)}
.pricing-stack__item{--pstack-rotate:0deg;--pstack-lift:0px;--pstack-shift:0px;transform:translateX(calc(-50% + var(--pstack-shift))) translateY(var(--pstack-lift)) rotate(var(--pstack-rotate));transform-origin:50% 150%;transition:transform 380ms cubic-bezier(.22,1,.36,1),opacity 260ms ease}
.pricing-stack__item:nth-child(1){--pstack-rotate:-9deg;--pstack-shift:-86px;--pstack-lift:12px;z-index:1}
.pricing-stack__item:nth-child(2){--pstack-lift:-26px;z-index:3;animation:pricing-stack-rise 560ms cubic-bezier(.22,1,.36,1) both}
.pricing-stack__item:nth-child(3){--pstack-rotate:9deg;--pstack-shift:86px;--pstack-lift:12px;z-index:2}
.pricing-stack__deck:hover .pricing-stack__item{opacity:.78}
.pricing-stack__item:hover,.pricing-stack__item:focus-within{--pstack-rotate:0deg;--pstack-lift:-70px;z-index:5;opacity:1 !important}
.pricing-stack__card--featured{border-color:color-mix(in srgb,var(--pstack-accent) 55%,var(--pstack-line));box-shadow:var(--pstack-shadow),0 0 0 1px color-mix(in srgb,var(--pstack-accent) 30%,transparent)}
.pricing-stack__card--selected{border-color:color-mix(in srgb,var(--pstack-accent) 85%,var(--pstack-line));box-shadow:var(--pstack-shadow),0 0 0 1px color-mix(in srgb,var(--pstack-accent) 55%,transparent)}
.pricing-stack__mark{opacity:0;transform:scale(.6);transition:opacity 200ms ease,transform 240ms cubic-bezier(.34,1.56,.64,1)}
.pricing-stack__card--selected .pricing-stack__mark{opacity:1;transform:scale(1)}
.pricing-stack__card--selected .pricing-stack__cta{border-color:color-mix(in srgb,var(--pstack-accent) 70%,transparent);background:color-mix(in srgb,var(--pstack-accent) 20%,transparent);color:color-mix(in srgb,var(--pstack-accent) 80%,var(--pstack-text))}
.pricing-stack__feature::before{content:'';position:absolute;top:6px;left:0;width:5px;height:5px;border-radius:50%;background:color-mix(in srgb,var(--pstack-accent) 80%,var(--pstack-text))}
.pricing-stack__card:hover .pricing-stack__cta svg{transform:translateX(3px)}
.pricing-stack__cta svg{transition:transform 200ms ease}
.pricing-stack__card:focus-visible{outline:2px solid var(--pstack-accent);outline-offset:3px}
@keyframes pricing-stack-rise{from{opacity:0;transform:translateX(-50%) translateY(30px) rotate(0deg)}to{opacity:1;transform:translateX(-50%) translateY(-26px) rotate(0deg)}}
@media (max-width: 560px){
  .pricing-stack__item:nth-child(1){--pstack-rotate:-8deg;--pstack-shift:-54px}
  .pricing-stack__item:nth-child(3){--pstack-rotate:8deg;--pstack-shift:54px}
}
@media (prefers-reduced-motion: reduce){
  .pricing-stack__item:nth-child(2){animation:none !important}
  .pricing-stack__item,.pricing-stack__card,.pricing-stack__mark{transition:none !important}
  .pricing-stack__item:hover,.pricing-stack__item:focus-within{--pstack-lift:-28px}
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
      className={`pricing-stack w-[min(100%,620px)] font-[inherit] text-[var(--pstack-text)] ${className}`.trim()}
      data-theme={resolved}
      style={{ '--pstack-accent': accent, ...style } as CSSProperties}
      aria-labelledby={deckId}
    >
      <h3
        className="m-0 mb-1 text-center text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--pstack-muted)]"
        id={deckId}
      >
        Pick a plan
      </h3>
      <ul className="relative m-0 h-[330px] list-none p-0 pb-6">
        {cards.map((plan, index) => {
          const featured = plan.featured ?? index === 1;
          return (
            <li key={plan.name} className="pricing-stack__item absolute bottom-0 left-1/2">
              <button
                type="button"
                className={`pricing-stack__card flex w-[250px] cursor-pointer flex-col gap-2 rounded-[18px] border border-[var(--pstack-line)] bg-[var(--pstack-surface)] px-[18px] pb-4 pt-[18px] text-left text-[var(--pstack-text)] shadow-[var(--pstack-shadow)] transition-[border-color,box-shadow,transform] hover:border-[var(--pstack-accent)] active:scale-[0.985] ${
                  featured ? 'pricing-stack__card--featured' : ''
                } ${active === index ? 'pricing-stack__card--selected' : ''}`.trim()}
                aria-pressed={active === index}
                onClick={() => choose(plan, index)}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[var(--pstack-muted)]">
                    {plan.name}
                  </span>
                  <span className="pricing-stack__mark grid h-[18px] w-[18px] place-items-center rounded-full bg-[color-mix(in_srgb,var(--pstack-accent)_20%,transparent)] text-[color-mix(in_srgb,var(--pstack-accent)_88%,var(--pstack-text))]">
                    <Check />
                  </span>
                </span>
                <span className="flex items-baseline gap-[3px] text-[30px] font-bold leading-none tracking-[-0.04em]">
                  <span className="mt-1 self-start text-sm font-semibold text-[var(--pstack-muted)]">{currency}</span>
                  {plan.price}
                  <span className="ml-0.5 text-[11.5px] font-medium text-[var(--pstack-muted)]">
                    /{plan.period ?? 'month'}
                  </span>
                </span>
                <span className="my-0.5 h-px bg-[var(--pstack-line)]" />
                <span className="flex flex-col gap-[5px]">
                  {(plan.features ?? []).slice(0, 3).map(feature => (
                    <span
                      key={feature}
                      className="pricing-stack__feature relative pl-[13px] text-[11.5px] leading-[1.35] text-[var(--pstack-text)]"
                    >
                      {feature}
                    </span>
                  ))}
                </span>
                <span className="pricing-stack__cta mt-1.5 flex h-[34px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--pstack-line)] text-xs font-semibold transition-[background-color,border-color]">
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
      <style>{STYLES}</style>
    </section>
  );
};

export default PricingStack;
