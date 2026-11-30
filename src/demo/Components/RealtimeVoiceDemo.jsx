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

import RealtimeVoice from '../../content/Components/RealtimeVoice/RealtimeVoice';
import { realtimeVoice } from '../../constants/code/Components/realtimeVoiceCode';

const DEFAULT_PROPS = {
  preset: 'developer',
  theme: 'dark',
  autoPlay: true,
  loop: true,
  cyclePresets: true,
  speed: 1,
  showWaveform: true,
  enableSounds: true,
  pauseOnHover: true
};

const THEME_OPTIONS = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const PRESET_OPTIONS = [
  { value: 'developer', label: 'Developer' },
  { value: 'designer', label: 'Designer' },
  { value: 'support', label: 'Support' }
];

const RealtimeVoiceDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { preset, theme, autoPlay, loop, cyclePresets, speed, showWaveform, enableSounds, pauseOnHover } = props;

  const propData = useMemo(
    () => [
      {
        name: 'preset',
        type: 'VoicePresetKey',
        default: "'developer'",
        description: 'Active scenario preset (developer, designer, support). Each ships its own turns and model label.'
      },
      {
        name: 'dialogues',
        type: 'VoiceDialogueTurn[]',
        default: 'Preset turns',
        description: "Custom conversational turns (speaker: 'agent' | 'user', text) overriding the preset dialogue."
      },
      {
        name: 'modelName',
        type: 'string',
        default: 'Preset model',
        description: "Label for the AI voice model, exposed on the agent speaker badge's tooltip."
      },
      {
        name: 'autoPlay',
        type: 'boolean',
        default: 'true',
        description: 'Plays the conversation and advances through turns automatically.'
      },
      {
        name: 'loop',
        type: 'boolean',
        default: 'true',
        description: 'Loops the conversation once every turn has been spoken.'
      },
      {
        name: 'cyclePresets',
        type: 'boolean',
        default: 'true',
        description: 'Advances to the next scenario preset when a full cycle completes.'
      },
      {
        name: 'speed',
        type: 'number',
        default: '1',
        description: 'Multiplier for speech timing and turn transitions.'
      },
      {
        name: 'showWaveform',
        type: 'boolean',
        default: 'true',
        description: 'Renders the animated waveform bars beneath the orb.'
      },
      {
        name: 'enableSounds',
        type: 'boolean',
        default: 'true',
        description: 'Enables soft chimes on turn changes and mic toggles; audio only starts after a user interaction.'
      },
      {
        name: 'targetLoops',
        type: 'number',
        default: '-',
        description: 'Number of full cycles to play before halting (useful for recorder sync).'
      },
      {
        name: 'pauseOnHover',
        type: 'boolean',
        default: 'true',
        description: 'Holds the conversation while the pointer is over the card.'
      },
      {
        name: 'onSequenceComplete',
        type: '() => void',
        default: '-',
        description: 'Called each time a full pass of turns finishes.'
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
            minH={620}
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            px={2}
            py={6}
          >
            <RealtimeVoice
              key={`${preset}-${theme}-${autoPlay}`}
              preset={preset}
              theme={theme}
              autoPlay={autoPlay}
              loop={loop}
              cyclePresets={cyclePresets}
              speed={speed}
              showWaveform={showWaveform}
              enableSounds={enableSounds}
              pauseOnHover={pauseOnHover}
            />
          </Box>

          <Customize>
            <PreviewSelect
              title="Preset"
              options={PRESET_OPTIONS}
              value={preset}
              onChange={value => updateProp('preset', value)}
              width={120}
            />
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
            <PreviewSwitch title="Loop" isChecked={loop} onChange={value => updateProp('loop', value)} />
            <PreviewSwitch
              title="Cycle Presets"
              isChecked={cyclePresets}
              onChange={value => updateProp('cyclePresets', value)}
            />
            <PreviewSwitch
              title="Show Waveform"
              isChecked={showWaveform}
              onChange={value => updateProp('showWaveform', value)}
            />
            <PreviewSwitch
              title="Enable Sounds"
              isChecked={enableSounds}
              onChange={value => updateProp('enableSounds', value)}
            />
            <PreviewSwitch
              title="Pause On Hover"
              isChecked={pauseOnHover}
              onChange={value => updateProp('pauseOnHover', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={realtimeVoice} componentName="RealtimeVoice" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default RealtimeVoiceDemo;
