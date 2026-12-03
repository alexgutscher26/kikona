import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';

import CodeExample from '../../components/code/CodeExample';
import Customize from '../../components/common/Preview/Customize';
import Dependencies from '../../components/code/Dependencies';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';
import PreviewInput from '../../components/common/Preview/PreviewInput';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PropTable from '../../components/common/Preview/PropTable';
import RefreshButton from '../../components/common/Preview/RefreshButton';
import useComponentProps from '../../hooks/useComponentProps';
import useForceRerender from '../../hooks/useForceRerender';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import FlipText from '../../content/TextAnimations/FlipText/FlipText';
import { flipText } from '../../constants/code/TextAnimations/flipTextCode';
import { LOOK, PRESET_OPTIONS, presetProps } from './presets/FlipText';

const DEFAULT_PROPS = {
  preset: 'roll',
  text: 'Flip into view',
  textColor: '',
  ...LOOK
};

const AXIS_OPTIONS = [
  { value: 'x', label: 'Forward' },
  { value: 'y', label: 'Sideways' }
];

const propData = [
  {
    name: 'text',
    type: 'string',
    default: '"Flip into view"',
    description: 'The text to flip. Every character becomes its own panel.'
  },
  {
    name: 'duration',
    type: 'number',
    default: '2.2',
    description:
      'Length of one flip cycle, in seconds. The turn takes the first quarter of it and the letter rests afterwards.'
  },
  {
    name: 'delay',
    type: 'number',
    default: '0',
    description: 'How long every character waits before its first flip, in seconds.'
  },
  {
    name: 'stagger',
    type: 'number',
    default: '0.25',
    description:
      'How far the characters trail each other, as a share of duration. Characters flip in a wave from the start of the text to its end.'
  },
  {
    name: 'loop',
    type: 'boolean',
    default: 'true',
    description: 'Keeps the text flipping. Turn it off to play the wave once and hold.'
  },
  {
    name: 'together',
    type: 'boolean',
    default: 'false',
    description: 'Flips every character at the same time instead of staggering them.'
  },
  {
    name: 'axis',
    type: '"x" | "y"',
    default: '"x"',
    description: 'Which way each letter tumbles. "x" rolls it forward, "y" spins it sideways.'
  },
  {
    name: 'separator',
    type: 'string',
    default: '" "',
    description: 'What the text is split on. Words never break across lines.'
  },
  {
    name: 'perspective',
    type: 'number',
    default: '500',
    description: 'Camera distance for the flip, in px. Lower values look deeper.'
  },
  {
    name: 'fontSize',
    type: 'string | number',
    default: '76',
    description: 'Font size of the text. Numbers are in px.'
  },
  {
    name: 'fontWeight',
    type: 'string | number',
    default: '800',
    description: 'Font weight of the text.'
  },
  {
    name: 'color',
    type: 'string',
    default: '"currentColor"',
    description: 'Colour of the letters. Follows the surrounding text colour by default.'
  },
  {
    name: 'className',
    type: 'string',
    default: '""',
    description: 'Extra class names for the root element.'
  },
  {
    name: 'style',
    type: 'CSSProperties',
    default: '{}',
    description: 'Inline styles for the root element.'
  }
];

const FlipTextDemo = () => {
  const [key, forceRerender] = useForceRerender();
  const { randomizeProps, props, defaultProps, updateProp, updateProps, resetProps, hasChanges } =
    useComponentProps(DEFAULT_PROPS);
  const { preset, textColor, ...settings } = props;
  const ink = useColorModeValue('#18181b', '#ffffff');

  const applyPreset = value => {
    updateProps({ ...presetProps(value, { defaults: defaultProps }), preset: value });
    forceRerender();
  };

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
      demoOnlyProps={['preset', 'textColor']}
    >
      <TabsLayout>
        <PreviewTab>
          <Box position="relative" className="demo-container" minH={430} overflow="hidden">
            <RefreshButton onClick={forceRerender} />
            <Box
              position="relative"
              minH={430}
              display="flex"
              alignItems="center"
              justifyContent="center"
              textAlign="center"
              px={8}
            >
              <FlipText key={key} {...settings} color={textColor || 'currentColor'} />
            </Box>
          </Box>

          <Customize>
            <PreviewSelect title="Preset" options={PRESET_OPTIONS} value={preset} onChange={applyPreset} />
            <PreviewColorPickerCustom
              title="Text Color"
              color={textColor || ink}
              onChange={value => updateProp('textColor', value)}
            />
            <PreviewInput
              title="Text"
              value={settings.text}
              placeholder="Enter heading text"
              maxLength={26}
              onChange={value => updateProp('text', value)}
            />
            <PreviewSelect
              title="Axis"
              options={AXIS_OPTIONS}
              value={settings.axis}
              onChange={value => updateProp('axis', value)}
            />
            <PreviewSlider
              title="Duration"
              min={0.6}
              max={4}
              step={0.1}
              value={settings.duration}
              valueUnit="s"
              onChange={value => updateProp('duration', value)}
            />
            <PreviewSlider
              title="Delay"
              min={0}
              max={1.5}
              step={0.05}
              value={settings.delay}
              valueUnit="s"
              onChange={value => updateProp('delay', value)}
            />
            <PreviewSlider
              title="Stagger"
              min={0}
              max={1}
              step={0.05}
              value={settings.stagger}
              isDisabled={settings.together}
              onChange={value => updateProp('stagger', value)}
            />
            <PreviewSlider
              title="Perspective"
              min={200}
              max={1200}
              step={25}
              value={settings.perspective}
              valueUnit="px"
              onChange={value => updateProp('perspective', value)}
            />
            <PreviewSlider
              title="Font Size"
              min={40}
              max={140}
              step={2}
              value={settings.fontSize}
              valueUnit="px"
              onChange={value => updateProp('fontSize', value)}
            />
            <PreviewSlider
              title="Font Weight"
              min={300}
              max={900}
              step={50}
              value={settings.fontWeight}
              onChange={value => updateProp('fontWeight', value)}
            />
            <PreviewSwitch
              title="Together"
              isChecked={settings.together}
              onChange={value => updateProp('together', value)}
            />
            <PreviewSwitch title="Loop" isChecked={settings.loop} onChange={value => updateProp('loop', value)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={flipText} componentName="FlipText" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default FlipTextDemo;
