export const LOOK = {
  plan: 'Pro',
  price: 24,
  currency: '$',
  period: 'month',
  description: 'For teams that ship every week and need room to grow.',
  features: ['Unlimited projects', 'Custom domains', 'Priority support'],
  ctaLabel: 'Start free trial',
  badge: 'Most popular',
  featured: false,
  accent: '#8b5cf6',
  theme: 'auto'
};

export const PRESETS = {
  classic: {},
  featured: { featured: true, price: 32, accent: '#8b5cf6' },
  quiet: { badge: '', featured: false, accent: '#38bdf8', plan: 'Starter', price: 9 }
};

export const PRESET_OPTIONS = [
  { value: 'classic', label: 'Classic' },
  { value: 'featured', label: 'Featured' },
  { value: 'quiet', label: 'Quiet' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
