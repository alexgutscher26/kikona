import { useMemo, useState } from 'react';
import { Box, Button } from '@chakra-ui/react';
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
  title: 'CI/CD Pipeline Protocol',
  subtitle: 'Execute build and deployment stages sequentially.',
  speed: 900,
  autoRun: true,
  failAt: 4,
  skipAt: 3,
  closable: true,
  width: 460
};

const FAIL_OPTIONS = [
  { value: '-1', label: 'Never' },
  { value: '0', label: 'Step 1' },
  { value: '1', label: 'Step 2' },
  { value: '2', label: 'Step 3' },
  { value: '3', label: 'Step 4' },
  { value: '4', label: 'Step 5' }
];

const SKIP_OPTIONS = [
  { value: '-1', label: 'None' },
  { value: '0', label: 'Step 1' },
  { value: '1', label: 'Step 2' },
  { value: '2', label: 'Step 3' },
  { value: '3', label: 'Step 4' },
  { value: '4', label: 'Step 5' }
];

const DeployPipelineDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { title, subtitle, speed, autoRun, failAt, skipAt, closable, width } = props;
  const [closed, setClosed] = useState(false);

  const propData = useMemo(
    () => [
      {
        name: 'title',
        type: 'string',
        default: '"CI/CD Pipeline Protocol"',
        description: 'Card heading, paired with the sparkle glyph.'
      },
      {
        name: 'subtitle',
        type: 'string',
        default: '"Execute build and deployment stages sequentially."',
        description: 'One line under the heading explaining what the run does.'
      },
      {
        name: 'steps',
        type: 'DeployPipelineStep[]',
        default: 'five deploy steps',
        description: 'Ordered stages: title, description, optional icon key and log line.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '900',
        description: 'Milliseconds each step stays active before the next one starts.'
      },
      {
        name: 'autoRun',
        type: 'boolean',
        default: 'true',
        description: 'Starts the run shortly after mount. Turn it off for a still picture.'
      },
      {
        name: 'failAt',
        type: 'number',
        default: '4',
        description: 'Index of the step that errors out. -1 runs every step to completion.'
      },
      {
        name: 'skipAt',
        type: 'number',
        default: '3',
        description: 'Index of the step reported as bypassed, with its own log line.'
      },
      { name: 'closable', type: 'boolean', default: 'true', description: 'Shows the close button in the header.' },
      { name: 'onClose', type: '() => void', default: '-', description: 'Called when the close button is pressed.' },
      { name: 'onRetry', type: '() => void', default: '-', description: 'Called before the run restarts.' },
      {
        name: 'width',
        type: 'number',
        default: '460',
        description: 'Maximum card width in pixels; it shrinks to fit narrow containers.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the wrapper.' },
      { name: 'style', type: 'CSSProperties', default: '-', description: 'Inline styles for the wrapper.' }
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
            minH={660}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            {closed ? (
              <Button size="sm" onClick={() => setClosed(false)}>
                Show pipeline
              </Button>
            ) : (
              <DeployPipeline
                key={`${autoRun}-${failAt}-${skipAt}`}
                title={title}
                subtitle={subtitle}
                speed={speed}
                autoRun={autoRun}
                failAt={failAt}
                skipAt={skipAt}
                closable={closable}
                width={width}
                onClose={() => setClosed(true)}
              />
            )}
          </Box>

          <Customize>
            <PreviewSlider
              title="Speed"
              min={300}
              max={2000}
              step={100}
              value={speed}
              valueUnit="ms"
              onChange={val => updateProp('speed', val)}
            />
            <PreviewSlider
              title="Width"
              min={340}
              max={620}
              step={10}
              value={width}
              valueUnit="px"
              onChange={val => updateProp('width', val)}
            />
            <PreviewSelect
              title="Fail At"
              options={FAIL_OPTIONS}
              value={String(failAt)}
              onChange={val => updateProp('failAt', Number(val))}
              width={120}
            />
            <PreviewSelect
              title="Skip Step"
              options={SKIP_OPTIONS}
              value={String(skipAt)}
              onChange={val => updateProp('skipAt', Number(val))}
              width={120}
            />
            <PreviewSwitch title="Auto Run" isChecked={autoRun} onChange={val => updateProp('autoRun', val)} />
            <PreviewSwitch title="Closable" isChecked={closable} onChange={val => updateProp('closable', val)} />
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
