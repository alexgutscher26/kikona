import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import PricingSlider from '../../content/Pricing/PricingSlider/PricingSlider';
import { pricingSlider } from '../../constants/code/Pricing/pricingSliderCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/PricingSlider';

const DEFAULT_PROPS = {
  preset: 'team',
  ...LOOK
};

const ACCENT_OPTIONS = [
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#38bdf8', label: 'Sky' },
  { value: '#34d399', label: 'Emerald' },
  { value: '#fb923c', label: 'Amber' }
];

const THEME_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const propData = [
  { name: 'plan', type: 'string', default: '"Team"', description: 'Plan name above the amount.' },
  { name: 'basePrice', type: 'number', default: '29', description: 'Flat workspace fee added to every total.' },
  { name: 'perUnit', type: 'number', default: '6', description: 'Price added for each unit on the slider.' },
  { name: 'maxUnits', type: 'number', default: '50', description: 'Highest value the slider can reach.' },
  { name: 'defaultUnits', type: 'number', default: '10', description: 'Units the slider starts on.' },
  {
    name: 'unitLabel',
    type: 'string',
    default: '"seat"',
    description: 'Noun used for the count, the rate and the label.'
  },
  { name: 'currency', type: 'string', default: '"$"', description: 'Currency symbol printed before each amount.' },
  { name: 'accent', type: 'string', default: '"#8b5cf6"', description: 'Any CSS colour: track fill, thumb and count.' },
  {
    name: 'theme',
    type: '"auto" | "dark" | "light"',
    default: '"auto"',
    description: 'Follows the page theme, or forces one of the two palettes.'
  },
  {
    name: 'onChange',
    type: '(change) => void',
    default: '-',
    description: 'Called with { units, total } while the slider moves.'
  },
  { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root element.' },
  { name: 'style', type: 'CSSProperties', default: '{}', description: 'Inline styles for the root element.' }
];

const PricingSliderDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, ...settings } = props;

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  const codeBlock = useMemo(() => pricingSlider, []);

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
      demoOnlyProps={['preset']}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            position="relative"
            className="demo-container"
            minH={620}
            overflow="hidden"
            borderRadius="2xl"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #1c2029 0%, #0e1015 70%)' }}
          >
            <RefreshButton onClick={forceRerender} />
            <Box minH={620} display="flex" alignItems="center" justifyContent="center" p={8}>
              <PricingSlider
                key={`${key}-${settings.defaultUnits}-${settings.maxUnits}`}
                plan={settings.plan}
                basePrice={settings.basePrice}
                perUnit={settings.perUnit}
                maxUnits={settings.maxUnits}
                defaultUnits={settings.defaultUnits}
                unitLabel={settings.unitLabel}
                currency={settings.currency}
                accent={settings.accent}
                theme={settings.theme}
              />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewInput
              title="Plan"
              value={settings.plan}
              placeholder="Team"
              maxLength={20}
              onChange={value => updateProp('plan', value)}
            />
            <PreviewSlider
              title="Base Fee"
              min={0}
              max={200}
              step={1}
              value={settings.basePrice}
              onChange={value => updateProp('basePrice', value)}
            />
            <PreviewSlider
              title="Per Seat"
              min={0}
              max={40}
              step={1}
              value={settings.perUnit}
              onChange={value => updateProp('perUnit', value)}
            />
            <PreviewSlider
              title="Max Seats"
              min={5}
              max={200}
              step={5}
              value={settings.maxUnits}
              onChange={value => updateProp('maxUnits', value)}
            />
            <PreviewSelect
              title="Accent"
              options={ACCENT_OPTIONS}
              value={settings.accent}
              onChange={value => updateProp('accent', value)}
            />
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={value => updateProp('theme', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={codeBlock} componentName="PricingSlider" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default PricingSliderDemo;
