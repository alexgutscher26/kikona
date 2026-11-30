'use client';

import { useId, useState, type CSSProperties } from 'react';
import ShinyText from '@/components/ShinyText/ShinyText';
import SpotlightCard from '@/components/SpotlightCard/SpotlightCard';

export type PricingBilling = 'monthly' | 'yearly';

export interface PricingPlan {
  name: string;
  tagline: string;
  /** Price per month when billed monthly. */
  monthly: number;
  /** Price per month when billed yearly. */
  yearly: number;
  cta: string;
  href: string;
  features: string[];
  featured?: boolean;
  note?: string;
}

export interface PricingSectionProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  plans?: PricingPlan[];
  defaultBilling?: PricingBilling;
  /** Only used for the "save N%" label; set it to match your yearly prices. */
  yearlyDiscount?: number;
  currency?: string;
  accent?: string;
  theme?: 'dark' | 'light';
  className?: string;
}

const PALETTES = {
  dark: {
    heading: 'text-white',
    body: 'text-white/60',
    muted: 'text-white/40',
    rule: 'border-white/15',
    pill: 'rounded-full bg-white px-3 py-1 text-[0.6875rem] font-medium tracking-wide text-zinc-900',
    toggle: 'text-white/60',
    toggleActive: 'bg-white text-zinc-900',
    solid: 'bg-white text-zinc-900 hover:bg-white/90',
    outline: 'border border-white/20 text-white hover:border-white/50'
  },
  light: {
    heading: 'text-zinc-900',
    body: 'text-zinc-600',
    muted: 'text-zinc-500',
    rule: 'border-zinc-300',
    pill: 'rounded-full bg-zinc-900 px-3 py-1 text-[0.6875rem] font-medium tracking-wide text-white',
    toggle: 'text-zinc-500',
    toggleActive: 'bg-zinc-900 text-white',
    solid: 'bg-zinc-900 text-white hover:bg-zinc-800',
    outline: 'border border-zinc-300 text-zinc-900 hover:border-zinc-500'
  }
} as const;

const DEFAULT_PLANS: PricingPlan[] = [
  {
    name: 'Solo',
    tagline: 'One project, one person shipping it.',
    monthly: 19,
    yearly: 15,
    cta: 'Start with Solo',
    href: '#solo',
    features: ['Unlimited components', 'Private projects', 'Community support', 'MIT licence for client work']
  },
  {
    name: 'Studio',
    tagline: 'A team with a deadline.',
    monthly: 49,
    yearly: 39,
    cta: 'Start with Studio',
    href: '#studio',
    featured: true,
    note: 'Most teams start here.',
    features: [
      'Everything in Solo',
      '5 seats, shared billing',
      'Priority issues',
      'Private Discord channel',
      'Figma library'
    ]
  },
  {
    name: 'Agency',
    tagline: 'Many clients, one design system.',
    monthly: 129,
    yearly: 103,
    cta: 'Start with Agency',
    href: '#agency',
    features: [
      'Everything in Studio',
      'Unlimited seats',
      'Client hand-off licence',
      '48 hour support',
      'Security review'
    ]
  }
];

const Check = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M4 10.5l4 4 8-9" />
  </svg>
);

const PricingSection = ({
  eyebrow = 'Pricing',
  heading = 'Plans that scale with the work',
  subheading = 'Every plan includes the whole component library. The difference is seats, support and how you hand the work over.',
  plans = DEFAULT_PLANS,
  defaultBilling = 'monthly',
  yearlyDiscount = 20,
  currency = 'USD',
  accent = '#a78bfa',
  theme = 'dark',
  className = ''
}: PricingSectionProps) => {
  const [billing, setBilling] = useState<PricingBilling>(defaultBilling);
  const headingId = useId();
  const palette = PALETTES[theme];
  const price = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  });

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <ShinyText
            text={eyebrow}
            className="text-xs font-medium uppercase tracking-[0.2em]"
            color={theme === 'light' ? '#52525b' : '#a1a1aa'}
            shineColor={accent}
            speed={3}
          />
          <h2 id={headingId} className={`mt-4 text-4xl font-medium tracking-tight sm:text-5xl ${palette.heading}`}>
            {heading}
          </h2>
          <p className={`mt-4 text-base leading-relaxed ${palette.body}`}>{subheading}</p>
        </div>

        <div className="mt-10 flex justify-center">
          <div
            role="group"
            aria-label="Billing period"
            className={`inline-flex items-center gap-1 rounded-full border p-1 ${palette.rule}`}
          >
            {(['monthly', 'yearly'] as const).map(option => (
              <button
                key={option}
                type="button"
                aria-pressed={billing === option}
                onClick={() => setBilling(option)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
                  billing === option ? palette.toggleActive : palette.toggle
                }`}
              >
                {option === 'monthly' ? 'Monthly' : 'Yearly'}
                {option === 'yearly' && <span className="text-xs opacity-70">−{yearlyDiscount}%</span>}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map(plan => {
            const amount = billing === 'monthly' ? plan.monthly : plan.yearly;

            return (
              <li key={plan.name} className="h-full">
                <SpotlightCard
                  theme={theme}
                  spotlightColor={plan.featured ? accent : undefined}
                  intensity={plan.featured ? 0.3 : 0.16}
                  borderGlow={plan.featured ? 0.9 : 0.5}
                  className="flex h-full flex-col"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className={`text-lg font-medium ${palette.heading}`}>{plan.name}</h3>
                      <p className={`mt-1 text-sm ${palette.body}`}>{plan.tagline}</p>
                    </div>
                    {plan.featured && <span className={palette.pill}>Most popular</span>}
                  </div>

                  <div className="mt-6 flex items-end gap-1">
                    <span className={`text-4xl font-medium tracking-tight ${palette.heading}`}>
                      {price.format(amount)}
                    </span>
                    <span className={`pb-1 text-sm ${palette.muted}`}>/ month</span>
                  </div>
                  <p className={`mt-1 text-xs ${palette.muted}`}>
                    {billing === 'yearly' ? `Billed ${price.format(amount * 12)} yearly` : 'Billed monthly'}
                  </p>

                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map(feature => (
                      <li key={feature} className={`flex gap-2 ${palette.body}`}>
                        <Check className="mt-0.5 size-4 shrink-0" style={{ color: accent }} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <a
                      href={plan.href}
                      className={`inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
                        plan.featured ? palette.solid : palette.outline
                      }`}
                    >
                      {plan.cta}
                    </a>
                    {plan.note && <p className={`mt-3 text-center text-xs ${palette.muted}`}>{plan.note}</p>}
                  </div>
                </SpotlightCard>
              </li>
            );
          })}
        </ul>

        <p className={`mt-10 text-center text-xs ${palette.muted}`}>
          Prices in {currency}, excluding tax. Switch or cancel at any time.
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
