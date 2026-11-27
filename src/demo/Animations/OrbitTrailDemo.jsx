import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';

import OrbitTrail from '../../content/Animations/OrbitTrail/OrbitTrail';
import { orbitTrail } from '../../constants/code/Animations/orbitTrailCode';

const DEFAULT_PROPS = {
  count: 4,
  size: 340,
  speed: 9,
  dotSize: 6,
  glow: true,
  paused: false
};

const OrbitTrailDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { count, size, speed, dotSize, glow, paused } = props;

  const propData = useMemo(
    () => [
      {
        name: 'count',
        type: 'number',
        default: '4',
        description: 'Number of orbit rings (1–6). Each ring gets its own colour and lap time.'
      },
      { name: 'size', type: 'number', default: '340', description: 'Width and height of the square stage in pixels.' },
      {
        name: 'speed',
        type: 'number',
        default: '9',
        description: 'Seconds the first ring takes for one lap; outer rings lap slower.'
      },
      { name: 'dotSize', type: 'number', default: '6', description: 'Diameter of a comet head in pixels.' },
      {
        name: 'colors',
        type: 'string[]',
        default: 'amber, violet, sky, emerald, pink, yellow',
        description: 'Ring palette, cycled when there are more rings than colours.'
      },
      {
        name: 'glow',
        type: 'boolean',
        default: 'true',
        description: 'Adds the halo around the core and the bloom behind each comet.'
      },
      {
        name: 'paused',
        type: 'boolean',
        default: 'false',
        description: 'Freezes every ring and the core pulse without unmounting them.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the stage.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the stage.' }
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
            className="demo-container"
            minH={460}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={8}
          >
            <OrbitTrail count={count} size={size} speed={speed} dotSize={dotSize} glow={glow} paused={paused} />
          </Box>

          <Customize>
            <PreviewSlider
              title="Rings"
              min={1}
              max={6}
              step={1}
              value={count}
              onChange={val => updateProp('count', val)}
            />
            <PreviewSlider
              title="Size"
              min={220}
              max={460}
              step={20}
              value={size}
              valueUnit="px"
              onChange={val => updateProp('size', val)}
            />
            <PreviewSlider
              title="Speed"
              min={4}
              max={20}
              step={1}
              value={speed}
              valueUnit="s"
              onChange={val => updateProp('speed', val)}
            />
            <PreviewSlider
              title="Dot Size"
              min={3}
              max={12}
              step={1}
              value={dotSize}
              valueUnit="px"
              onChange={val => updateProp('dotSize', val)}
            />
            <PreviewSwitch title="Glow" isChecked={glow} onChange={val => updateProp('glow', val)} />
            <PreviewSwitch title="Paused" isChecked={paused} onChange={val => updateProp('paused', val)} />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={orbitTrail} componentName="OrbitTrail" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default OrbitTrailDemo;
