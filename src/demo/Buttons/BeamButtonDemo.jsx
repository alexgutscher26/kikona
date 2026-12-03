import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import CodeExample from '../../components/code/CodeExample';
import Dependencies from '../../components/code/Dependencies';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewSelect from '../../components/common/Preview/PreviewSelect';
import PreviewColorPickerCustom from '../../components/common/Preview/PreviewColorPickerCustom';

import BeamButton from '../../content/Buttons/BeamButton/BeamButton';
import { beamButton } from '../../constants/code/Buttons/beamButtonCode';

const DEFAULT_PROPS = {
  size: 'md',
  radius: 999,
  colorA: '#8b5cf6',
  colorB: '#22d3ee',
  background: '#0b0b12',
  textColor: '#f8fafc',
  speed: 3.2,
  glow: true,
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const BeamButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, radius, colorA, colorB, background, textColor, speed, glow, disabled } = props;

  const renderedBackground = useColorModeValue(
    background === DEFAULT_PROPS.background ? '#f6f6f6' : background,
    background
  );
  const renderedText = useColorModeValue(textColor === DEFAULT_PROPS.textColor ? '#18181b' : textColor, textColor);

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '"Beam"', description: 'Button label.' },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: 'Height, padding and font size preset.'
      },
      { name: 'radius', type: 'number', default: '999', description: 'Corner radius in pixels.' },
      { name: 'colorA', type: 'string', default: '"#8b5cf6"', description: 'First colour of the travelling beam.' },
      {
        name: 'colorB',
        type: 'string',
        default: '"#22d3ee"',
        description: 'Second colour of the beam and the focus ring.'
      },
      {
        name: 'background',
        type: 'string',
        default: '"#0b0b12"',
        description: 'Fill colour inside the 2px beam border.'
      },
      { name: 'textColor', type: 'string', default: '"#f8fafc"', description: 'Label colour.' },
      {
        name: 'speed',
        type: 'number',
        default: '3.2',
        description: 'Seconds for the beam to complete one orbit.'
      },
      { name: 'glow', type: 'boolean', default: 'true', description: 'Coloured glow on hover.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the button and ignores input.' },
      { name: 'onClick', type: '() => void', default: '-', description: 'Called on click.' },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the button.' }
    ],
    []
  );

  return (
    <ComponentPropsProvider
      randomizeProps={randomizeProps}
      props={props}
      defaultProps={DEFAULT_PROPS}
      resetProps={resetProps}
      hasChanges={hasChanges}
    >
      <TabsLayout>
        <PreviewTab>
          <Box
            position="relative"
            className="demo-container"
            h={400}
            overflow="hidden"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <BeamButton
              size={size}
              radius={radius}
              colorA={colorA}
              colorB={colorB}
              background={renderedBackground}
              textColor={renderedText}
              speed={speed}
              glow={glow}
              disabled={disabled}
            >
              Ship it
            </BeamButton>
          </Box>

          <Customize>
            <PreviewSelect
              title="Size"
              options={SIZE_OPTIONS}
              value={size}
              onChange={val => updateProp('size', val)}
              width={140}
            />
            <PreviewSlider
              title="Radius"
              min={0}
              max={40}
              step={1}
              value={radius}
              valueUnit="px"
              onChange={val => updateProp('radius', val)}
            />
            <PreviewColorPickerCustom title="Beam A" color={colorA} onChange={val => updateProp('colorA', val)} />
            <PreviewColorPickerCustom title="Beam B" color={colorB} onChange={val => updateProp('colorB', val)} />
            <PreviewColorPickerCustom
              title="Background"
              color={renderedBackground}
              onChange={val => updateProp('background', val)}
            />
            <PreviewColorPickerCustom
              title="Text"
              color={renderedText}
              onChange={val => updateProp('textColor', val)}
            />
            <PreviewSlider
              title="Speed"
              min={1}
              max={10}
              step={0.2}
              value={speed}
              valueUnit="s"
              onChange={val => updateProp('speed', val)}
            />
            <PreviewSwitch title="Glow" isChecked={glow} onChange={val => updateProp('glow', val)} />
            <PreviewSwitch title="Disabled" isChecked={disabled} onChange={val => updateProp('disabled', val)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={beamButton} componentName="BeamButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default BeamButtonDemo;
