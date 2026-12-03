export const LOOK = {
  plan: 'Team',
  basePrice: 29,
  perUnit: 6,
  maxUnits: 50,
  defaultUnits: 10,
  unitLabel: 'seat',
  currency: '$',
  accent: '#8b5cf6',
  theme: 'auto'
};

export const PRESETS = {
  team: {},
  startup: { plan: 'Startup', basePrice: 0, perUnit: 9, maxUnits: 20, defaultUnits: 3, accent: '#38bdf8' },
  events: {
    plan: 'Events',
    basePrice: 0,
    perUnit: 2,
    maxUnits: 500,
    defaultUnits: 100,
    unitLabel: '1k events',
    accent: '#34d399'
  }
};

export const PRESET_OPTIONS = [
  { value: 'team', label: 'Team' },
  { value: 'startup', label: 'Startup' },
  { value: 'events', label: 'Events' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
