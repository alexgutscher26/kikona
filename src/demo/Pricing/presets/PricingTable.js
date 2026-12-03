const PLANS = [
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

const TEAM_PLANS = [
  {
    name: 'Team',
    price: 12,
    period: 'month',
    features: ['Unlimited projects', 'Shared library', 'Role permissions']
  },
  {
    name: 'Studio',
    price: 39,
    period: 'month',
    featured: true,
    features: ['Unlimited projects', 'Shared library', 'Role permissions', 'White label', 'Priority review']
  }
];

export const LOOK = {
  currency: '$',
  ctaLabel: 'Choose plan',
  accent: '#8b5cf6',
  theme: 'auto'
};

export const PRESETS = {
  saas: { plans: PLANS },
  team: { plans: TEAM_PLANS, accent: '#38bdf8' },
  yearly: { plans: PLANS.map(plan => ({ ...plan, price: Math.round(plan.price * 10), period: 'year' })) }
};

export const PRESET_OPTIONS = [
  { value: 'saas', label: 'SaaS' },
  { value: 'team', label: 'Team' },
  { value: 'yearly', label: 'Yearly' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
