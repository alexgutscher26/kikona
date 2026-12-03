export const LOOK = {
  plan: 'Pro',
  monthlyPrice: 19,
  yearlyPrice: 15,
  currency: '$',
  savingLabel: 'Save 20%',
  initialPeriod: 'monthly',
  accent: '#8b5cf6',
  theme: 'auto'
};

export const PRESETS = {
  monthly: {},
  yearly: { initialPeriod: 'yearly' },
  team: { plan: 'Team', monthlyPrice: 12, yearlyPrice: 9, savingLabel: 'Save 25%', accent: '#38bdf8' }
};

export const PRESET_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'team', label: 'Team' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
