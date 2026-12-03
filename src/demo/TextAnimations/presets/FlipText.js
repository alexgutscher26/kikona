export const LOOK = {
  duration: 2.2,
  delay: 0,
  stagger: 0.25,
  loop: true,
  together: false,
  axis: 'x',
  separator: ' ',
  perspective: 500,
  fontSize: 76,
  fontWeight: 800
};

export const PRESETS = {
  roll: {},
  spin: { axis: 'y' },
  sweep: { stagger: 0.85, duration: 3 },
  sync: { together: true, stagger: 0, duration: 1.4 }
};

export const PRESET_OPTIONS = [
  { value: 'roll', label: 'Roll' },
  { value: 'spin', label: 'Spin' },
  { value: 'sweep', label: 'Sweep' },
  { value: 'sync', label: 'All at once' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
