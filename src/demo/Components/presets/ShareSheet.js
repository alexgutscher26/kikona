export const LOOK = {
  url: 'https://kinora.dev/components/share-sheet',
  title: 'Share this page',
  triggerLabel: 'Share',
  variant: 'default',
  theme: 'auto',
  initialOpen: true
};

export const PRESETS = {
  sheet: {},
  message: { variant: 'message' },
  compact: { variant: 'compact', triggerLabel: 'Share' },
  light: { theme: 'light' }
};

export const PRESET_OPTIONS = [
  { value: 'sheet', label: 'Sheet' },
  { value: 'message', label: 'Message' },
  { value: 'compact', label: 'Compact' },
  { value: 'light', label: 'Light' }
];

export const presetProps = (value, { defaults = {} } = {}) => ({
  ...Object.fromEntries(Object.keys(LOOK).map(prop => [prop, defaults[prop]])),
  ...PRESETS[value]
});
