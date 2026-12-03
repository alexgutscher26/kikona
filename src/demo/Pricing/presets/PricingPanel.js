export const LOOK = {
  plan: 'Pro',
  description: 'A single plan built for businesses of all sizes, with no locked functionality or complicated tiers.',
  yearlyNote: '2 months free',
  usageLabel: 'pageviews',
  usageMax: 20000000,
  usageDefault: 2000000,
  accent: '#38bdf8',
  theme: 'auto'
};

export const PRESETS = {
  pro: {},
  startup: {
    plan: 'Startup',
    description: 'Usage-based pricing for small teams that want every metric without a sales call.',
    yearlyNote: '2 months free',
    usageLabel: 'events',
    usageMax: 500000,
    usageDefault: 50000,
    accent: '#8b5cf6'
  },
  agency: {
    plan: 'Agency',
    description: 'One workspace for every client site, with room for traffic spikes and shared reporting.',
    yearlyNote: '2 months free',
    usageLabel: 'pageviews',
    usageMax: 50000000,
    usageDefault: 8000000,
    accent: '#34d399'
  }
};

export const PRESET_OPTIONS = [
  { value: 'pro', label: 'Pro' },
  { value: 'startup', label: 'Startup' },
  { value: 'agency', label: 'Agency' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
