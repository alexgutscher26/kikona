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

import MagneticButton from '../../content/Buttons/MagneticButton/MagneticButton';
import { magneticButton } from '../../constants/code/Buttons/magneticButtonCode';

const DEFAULT_PROPS = {
  size: 'md',
  radius: 14,
  strength: 18,
  background: '#f8fafc',
  textColor: '#0b0b12',
  hoverBackground: '#ffffff',
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const MagneticButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, radius, strength, background, textColor, hoverBackground, disabled } = props;

  const renderedBackground = useColorModeValue(
    background === DEFAULT_PROPS.background ? '#18181b' : background,
    background
  );
  const renderedText = useColorModeValue(textColor === DEFAULT_PROPS.textColor ? '#ffffff' : textColor, textColor);
  const renderedHover = useColorModeValue(
    hoverBackground === DEFAULT_PROPS.hoverBackground ? '#27272a' : hoverBackground,
    hoverBackground
  );

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '"Magnetic"', description: 'Button label.' },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: 'Height, padding and font size preset.'
      },
      { name: 'radius', type: 'number', default: '14', description: 'Corner radius in pixels.' },
      {
        name: 'strength',
        type: 'number',
        default: '18',
        description: 'Maximum pull toward the cursor, in pixels, at the edge of the button.'
      },
      { name: 'background', type: 'string', default: '"#f8fafc"', description: 'Button body colour.' },
      { name: 'textColor', type: 'string', default: '"#0b0b12"', description: 'Label and focus ring colour.' },
      { name: 'hoverBackground', type: 'string', default: '"#ffffff"', description: 'Body colour on hover.' },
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
            <MagneticButton
              size={size}
              radius={radius}
              strength={strength}
              background={renderedBackground}
              textColor={renderedText}
              hoverBackground={renderedHover}
              disabled={disabled}
            >
              Pull me closer
            </MagneticButton>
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
            <PreviewSlider
              title="Strength"
              min={0}
              max={48}
              step={1}
              value={strength}
              valueUnit="px"
              onChange={val => updateProp('strength', val)}
            />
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
            <PreviewColorPickerCustom
              title="Hover"
              color={renderedHover}
              onChange={val => updateProp('hoverBackground', val)}
            />
            <PreviewSwitch title="Disabled" isChecked={disabled} onChange={val => updateProp('disabled', val)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={magneticButton} componentName="MagneticButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default MagneticButtonDemo;
