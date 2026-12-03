const STUDIO_PLANS = [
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

const PRODUCT_PLANS = [
  {
    name: 'Free',
    price: 0,
    period: 'month',
    features: ['1 board', '5 teammates', 'Community support']
  },
  {
    name: 'Team',
    price: 19,
    period: 'month',
    featured: true,
    features: ['Unlimited boards', 'Guest access', 'Version history']
  },
  {
    name: 'Business',
    price: 49,
    period: 'month',
    features: ['SAML SSO', 'Audit log', 'Priority support']
  }
];

export const LOOK = {
  currency: '$',
  accent: '#8b5cf6',
  theme: 'auto'
};

export const PRESETS = {
  studio: { plans: STUDIO_PLANS },
  product: { plans: PRODUCT_PLANS, accent: '#38bdf8' },
  yearly: { plans: STUDIO_PLANS.map(plan => ({ ...plan, price: plan.price * 10, period: 'year' })) }
};

export const PRESET_OPTIONS = [
  { value: 'studio', label: 'Studio' },
  { value: 'product', label: 'Product' },
  { value: 'yearly', label: 'Yearly' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
