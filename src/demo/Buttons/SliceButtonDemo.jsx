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

import SliceButton from '../../content/Buttons/SliceButton/SliceButton';
import { sliceButton } from '../../constants/code/Buttons/sliceButtonCode';

const DEFAULT_PROPS = {
  size: 'md',
  radius: 12,
  background: '#0b0b12',
  textColor: '#f8fafc',
  accentColor: '#c4b5fd',
  arrow: true,
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const SliceButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, radius, background, textColor, accentColor, arrow, disabled } = props;

  const renderedBackground = useColorModeValue(
    background === DEFAULT_PROPS.background ? '#f4f4f5' : background,
    background
  );
  const renderedText = useColorModeValue(textColor === DEFAULT_PROPS.textColor ? '#18181b' : textColor, textColor);
  const renderedAccent = useColorModeValue(
    accentColor === DEFAULT_PROPS.accentColor ? '#6d28d9' : accentColor,
    accentColor
  );

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '"Split"', description: 'Button label.' },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: 'Height, padding and font size preset.'
      },
      { name: 'radius', type: 'number', default: '12', description: 'Corner radius in pixels.' },
      { name: 'background', type: 'string', default: '"#0b0b12"', description: 'Button body colour.' },
      { name: 'textColor', type: 'string', default: '"#f8fafc"', description: 'Top half of the label.' },
      {
        name: 'accentColor',
        type: 'string',
        default: '"#c4b5fd"',
        description: 'Bottom half of the label, the centre rule and the focus ring.'
      },
      {
        name: 'arrow',
        type: 'boolean',
        default: 'true',
        description: 'Trailing arrow that nudges forward on hover.'
      },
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
            <SliceButton
              size={size}
              radius={radius}
              background={renderedBackground}
              textColor={renderedText}
              accentColor={renderedAccent}
              arrow={arrow}
              disabled={disabled}
            >
              View the release
            </SliceButton>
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
              title="Accent"
              color={renderedAccent}
              onChange={val => updateProp('accentColor', val)}
            />
            <PreviewSwitch title="Arrow" isChecked={arrow} onChange={val => updateProp('arrow', val)} />
            <PreviewSwitch title="Disabled" isChecked={disabled} onChange={val => updateProp('disabled', val)} />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={[]} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={sliceButton} componentName="SliceButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default SliceButtonDemo;
