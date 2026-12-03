import { useMemo, useState } from 'react';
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

import AuroraButton from '../../content/Buttons/AuroraButton/AuroraButton';
import { auroraButton } from '../../constants/code/Buttons/auroraButtonCode';

const DEFAULT_PROPS = {
  size: 'md',
  radius: 999,
  colorA: '#8b5cf6',
  colorB: '#22d3ee',
  colorC: '#f472b6',
  baseColor: '#0b0b12',
  textColor: '#f8fafc',
  speed: 9,
  glow: true,
  disabled: false
};

const SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
];

const AuroraButtonDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, radius, colorA, colorB, colorC, baseColor, textColor, speed, glow, disabled } = props;
  const [clicks, setClicks] = useState(0);

  const renderedBase = useColorModeValue(baseColor === DEFAULT_PROPS.baseColor ? '#f4f4f5' : baseColor, baseColor);
  const renderedText = useColorModeValue(textColor === DEFAULT_PROPS.textColor ? '#18181b' : textColor, textColor);

  const propData = useMemo(
    () => [
      { name: 'children', type: 'ReactNode', default: '"Aurora"', description: 'Button label.' },
      {
        name: 'size',
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        description: 'Height, padding and font size preset.'
      },
      { name: 'radius', type: 'number', default: '999', description: 'Corner radius in pixels.' },
      { name: 'colorA', type: 'string', default: '"#8b5cf6"', description: 'First colour in the drifting aurora.' },
      {
        name: 'colorB',
        type: 'string',
        default: '"#22d3ee"',
        description: 'Second colour in the aurora and the focus ring.'
      },
      { name: 'colorC', type: 'string', default: '"#f472b6"', description: 'Third colour in the aurora.' },
      { name: 'baseColor', type: 'string', default: '"#0b0b12"', description: 'Solid body colour under the aurora.' },
      { name: 'textColor', type: 'string', default: '"#f8fafc"', description: 'Label colour.' },
      {
        name: 'speed',
        type: 'number',
        default: '9',
        description: 'Seconds for the aurora to complete one turn.'
      },
      {
        name: 'glow',
        type: 'boolean',
        default: 'true',
        description: 'Soft coloured glow around the button on hover.'
      },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the button and ignores input.' },
      { name: 'onClick', type: '() => void', default: '-', description: 'Called on click, after the ripple starts.' },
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
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap="20px"
          >
            <AuroraButton
              size={size}
              radius={radius}
              colorA={colorA}
              colorB={colorB}
              colorC={colorC}
              baseColor={renderedBase}
              textColor={renderedText}
              speed={speed}
              glow={glow}
              disabled={disabled}
              onClick={() => setClicks(count => count + 1)}
            >
              Generate with Aurora
            </AuroraButton>
            <Box fontSize="12px" letterSpacing="0.02em" color="var(--text-muted)" aria-live="polite">
              {clicks ? `${clicks} click${clicks === 1 ? '' : 's'}` : 'Move over the button, then click'}
            </Box>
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
            <PreviewColorPickerCustom title="Aurora A" color={colorA} onChange={val => updateProp('colorA', val)} />
            <PreviewColorPickerCustom title="Aurora B" color={colorB} onChange={val => updateProp('colorB', val)} />
            <PreviewColorPickerCustom title="Aurora C" color={colorC} onChange={val => updateProp('colorC', val)} />
            <PreviewColorPickerCustom
              title="Background"
              color={renderedBase}
              onChange={val => updateProp('baseColor', val)}
            />
            <PreviewColorPickerCustom
              title="Text"
              color={renderedText}
              onChange={val => updateProp('textColor', val)}
            />
            <PreviewSlider
              title="Speed"
              min={3}
              max={24}
              step={1}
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
          <CodeExample codeObject={auroraButton} componentName="AuroraButton" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default AuroraButtonDemo;
