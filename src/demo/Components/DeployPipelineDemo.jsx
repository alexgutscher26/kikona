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
import PreviewSelect from '../../components/common/Preview/PreviewSelect';

import DeployPipeline from '../../content/Components/DeployPipeline/DeployPipeline';
import { deployPipeline } from '../../constants/code/Components/deployPipelineCode';

const DEFAULT_PROPS = {
  theme: 'dark',
  autoPlay: true,
  pauseOnHover: true,
  speed: 1
};

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const DeployPipelineDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { theme, autoPlay, pauseOnHover, speed } = props;

  const propData = useMemo(
    () => [
      {
        name: 'steps',
        type: 'DeployPipelineStep[]',
        default: 'four deploy stages',
        description:
          'Stages rendered in the pipeline: title, duration label, owner (name and optional role) and the detail line revealed while running.'
      },
      {
        name: 'cycle',
        type: 'DeployPipelineFrame[]',
        default: 'sample frames',
        description:
          'Keyframes the pipeline auto-advances through: active step index (-1 means every stage is done) and a per-frame duration in milliseconds.'
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Auto-advances through cycle on a timer.'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Pauses auto-advance while the pointer is over the pipeline.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: "Multiplier applied to each frame's duration."
      },
      { name: 'theme', type: "'dark' | 'light'", default: "'dark'", description: 'Card theme.' },
      { name: 'className', type: 'string', default: "''", description: 'Additional classes for the outer container.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the outer container.' }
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
            minH={640}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <DeployPipeline
              key={`${theme}-${autoPlay}`}
              theme={theme}
              autoPlay={autoPlay}
              pauseOnHover={pauseOnHover}
              speed={speed}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Theme"
              options={THEME_OPTIONS}
              value={theme}
              onChange={value => updateProp('theme', value)}
              width={110}
            />
            <PreviewSlider
              title="Speed"
              min={0.5}
              max={3}
              step={0.1}
              value={speed}
              valueUnit="x"
              onChange={value => updateProp('speed', value)}
            />
            <PreviewSwitch title="Auto Play" isChecked={autoPlay} onChange={value => updateProp('autoPlay', value)} />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              onChange={value => updateProp('pauseOnHover', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={deployPipeline} componentName="DeployPipeline" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default DeployPipelineDemo;
