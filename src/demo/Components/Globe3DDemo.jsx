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

import Globe3D from '../../content/Components/Globe3D/Globe3D';
import { globe3D } from '../../constants/code/Components/globe3DCode';

const TEAM = [
  { name: 'Maya Chen', label: 'San Francisco', lat: 37.77, lng: -122.42 },
  { name: 'Noah Williams', label: 'New York', lat: 40.71, lng: -74.0 },
  { name: 'Ava Patel', label: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Leo Martins', label: 'São Paulo', lat: -23.55, lng: -46.63 },
  { name: 'Yara Haddad', label: 'Cairo', lat: 30.04, lng: 31.24 },
  { name: 'Kenji Sato', label: 'Tokyo', lat: 35.68, lng: 139.69 },
  { name: 'Amara Okafor', label: 'Lagos', lat: 6.52, lng: 3.37 }
];

const DEFAULT_PROPS = {
  size: 380,
  markerSize: 44,
  rotateSpeed: 0.16,
  dragRotate: true,
  showAtmosphere: true,
  showArcs: true
};

const initials = name =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase();

const Globe3DDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const { size, markerSize, rotateSpeed, dragRotate, showAtmosphere, showArcs } = props;
  const [active, setActive] = useState(null);

  const dark = useColorModeValue(false, true);
  const panel = useColorModeValue('#f7f7f5', '#121214');
  const muted = useColorModeValue('#71717a', '#a1a1aa');
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const cardBg = useColorModeValue('#ffffff', '#18181b');
  const cardBorder = useColorModeValue('#e4e4e7', '#27272a');

  const propData = useMemo(
    () => [
      {
        name: 'markers',
        type: 'GlobeMarker[]',
        default: '-',
        description: 'Pins to place on the globe. Each one takes a name, a latitude and a longitude.'
      },
      {
        name: 'size',
        type: 'number',
        default: '380',
        description: 'Largest width of the globe in pixels. It shrinks with its container on small screens.'
      },
      { name: 'markerSize', type: 'number', default: '44', description: 'Diameter of the avatar pins in pixels.' },
      {
        name: 'rotateSpeed',
        type: 'number',
        default: '0.16',
        description: 'Idle spin in radians per second. Set it to 0 to leave the globe still.'
      },
      {
        name: 'dragRotate',
        type: 'boolean',
        default: 'true',
        description: 'Drag across the globe to spin it. Hovering a pin pauses the rotation.'
      },
      {
        name: 'showAtmosphere',
        type: 'boolean',
        default: 'true',
        description: 'Renders the glow that wraps the edge of the globe.'
      },
      {
        name: 'showArcs',
        type: 'boolean',
        default: 'true',
        description: 'Draws faded flight arcs between neighbouring pins, lifting off the surface.'
      },
      {
        name: 'dotColor',
        type: 'string',
        default: "''",
        description: 'Color of the dotted surface. Empty uses light indigo on dark and deep indigo on light.'
      },
      {
        name: 'atmosphereColor',
        type: 'string',
        default: "''",
        description: 'Color of the atmosphere glow and the cool fill light. Empty follows the theme.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Dark sphere, light pins and dark tooltips. Set it from your theme provider.'
      },
      {
        name: 'label',
        type: 'string',
        default: "'Globe'",
        description: 'Accessible name for the group. The pin count is appended.'
      },
      {
        name: 'onMarkerClick',
        type: '(marker: GlobeMarker) => void',
        default: '-',
        description: 'Called with the marker when a pin is clicked.'
      },
      { name: 'className', type: 'string', default: "''", description: 'Extra class names for the container.' },
      { name: 'markerClassName', type: 'string', default: "''", description: 'Extra class names for every pin.' }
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
            h={560}
            overflow="hidden"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bg={panel}
            color={ink}
            px={6}
          >
            <Box display="flex" flexDirection="column" alignItems="center" gap="16px">
              <Globe3D
                markers={TEAM}
                size={size}
                markerSize={markerSize}
                rotateSpeed={rotateSpeed}
                dragRotate={dragRotate}
                showAtmosphere={showAtmosphere}
                showArcs={showArcs}
                dark={dark}
                label="Distributed team"
                onMarkerClick={setActive}
              />
              <Box as="p" m={0} color={muted} fontSize="12px">
                Drag to spin, hover or focus a pin to pause
              </Box>
            </Box>

            {active ? (
              <Box
                position="absolute"
                left="20px"
                top="20px"
                display="flex"
                alignItems="center"
                gap="10px"
                px="12px"
                py="9px"
                border="1px solid"
                borderColor={cardBorder}
                borderRadius="12px"
                bg={cardBg}
                boxShadow="0 12px 30px rgba(2, 6, 23, 0.12)"
              >
                <Box
                  display="grid"
                  placeItems="center"
                  w="30px"
                  h="30px"
                  borderRadius="999px"
                  bg="#6366f1"
                  color="#ffffff"
                  fontSize="11px"
                  fontWeight={650}
                >
                  {initials(active.name)}
                </Box>
                <Box>
                  <Box fontSize="12px" fontWeight={600} lineHeight={1.3}>
                    {active.name}
                  </Box>
                  <Box fontSize="11px" color={muted} lineHeight={1.3}>
                    {active.label}
                  </Box>
                </Box>
              </Box>
            ) : null}
          </Box>

          <Customize>
            <PreviewSlider
              title="Size"
              min={280}
              max={460}
              step={10}
              value={size}
              valueUnit="px"
              onChange={value => updateProp('size', value)}
            />
            <PreviewSlider
              title="Pin Size"
              min={30}
              max={60}
              step={2}
              value={markerSize}
              valueUnit="px"
              onChange={value => updateProp('markerSize', value)}
            />
            <PreviewSlider
              title="Spin"
              min={0}
              max={0.6}
              step={0.02}
              value={rotateSpeed}
              onChange={value => updateProp('rotateSpeed', value)}
            />
            <PreviewSwitch
              title="Atmosphere"
              isChecked={showAtmosphere}
              onChange={value => updateProp('showAtmosphere', value)}
            />
            <PreviewSwitch title="Arcs" isChecked={showArcs} onChange={value => updateProp('showArcs', value)} />
            <PreviewSwitch
              title="Drag To Spin"
              isChecked={dragRotate}
              onChange={value => updateProp('dragRotate', value)}
            />
          </Customize>

          <PropTable data={propData} />
          <Dependencies dependencyList={['three', '@react-three/fiber']} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={globe3D} componentName="Globe3D" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default Globe3DDemo;
