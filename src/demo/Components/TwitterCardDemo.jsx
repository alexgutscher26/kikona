import { useMemo } from 'react';
import { Box } from '@chakra-ui/react';
import { CodeTab, PreviewTab, TabsLayout } from '../../components/common/TabsLayout';
import useComponentProps from '../../hooks/useComponentProps';
import { ComponentPropsProvider } from '../../components/context/ComponentPropsContext';
import { useColorModeValue } from '../../components/setup/color-mode';

import CodeExample from '../../components/code/CodeExample';
import PropTable from '../../components/common/Preview/PropTable';
import Customize from '../../components/common/Preview/Customize';
import PreviewSlider from '../../components/common/Preview/PreviewSlider';
import PreviewSwitch from '../../components/common/Preview/PreviewSwitch';
import PreviewInput from '../../components/common/Preview/PreviewInput';

import TwitterCard from '../../content/Components/TwitterCard/TwitterCard';
import { twitterCard } from '../../constants/code/Components/twitterCardCode';
import avatar from '../../assets/logos/kinora-sticker.png';

const TWITTER_PROFILE = {
  bio: 'Designing micro-interactions and animated React components for the modern web.',
  followers: '12.4K',
  following: '128',
  joinedDate: 'Joined November 2024',
  location: 'Remote',
  website: 'https://kinora.dev'
};

const DEFAULT_PROPS = {
  username: 'kinora_ui',
  name: 'Kinora UI',
  text: 'Follow me on',
  linkText: 'X',
  staticCard: false,
  enableLinkTilt: true,
  linkTiltMaxRotate: 5,
  enableCardTilt: true,
  cardTiltMaxRotate: 5
};

const TwitterCardDemo = () => {
  const { randomizeProps, props, updateProp, resetProps, hasChanges } = useComponentProps(DEFAULT_PROPS);
  const {
    username,
    name,
    text,
    linkText,
    staticCard,
    enableLinkTilt,
    linkTiltMaxRotate,
    enableCardTilt,
    cardTiltMaxRotate
  } = props;

  const dark = useColorModeValue(false, true);
  const ink = useColorModeValue('#18181b', '#f4f4f5');
  const panel = useColorModeValue('#f7f7f5', '#121214');

  const propData = useMemo(
    () => [
      {
        name: 'username',
        type: 'string',
        default: '-',
        description: 'The X handle. Used for the profile URL and API lookup.'
      },
      { name: 'name', type: 'string', default: '"Twitter User"', description: 'The display name of the profile.' },
      {
        name: 'avatarUrl',
        type: 'string',
        default: '""',
        description: 'Profile image. Empty shows the first letter of the name.'
      },
      {
        name: 'bannerUrl',
        type: 'string',
        default: '""',
        description: 'Cover image. Empty shows a neutral gradient.'
      },
      {
        name: 'staticCard',
        type: 'boolean',
        default: 'false',
        description: 'Renders the card on its own, without the follow link or popover.'
      },
      {
        name: 'joinedDate',
        type: 'string',
        default: '""',
        description: 'Fallback join label when the profile is not fetched.'
      },
      {
        name: 'year',
        type: 'number | string',
        default: '2026',
        description: 'Year used in the fallback "Joined" label.'
      },
      {
        name: 'profileData',
        type: 'TwitterProfileData',
        default: '-',
        description: 'Static bio, counts, location, website and join label. Skips the API request.'
      },
      { name: 'text', type: 'string', default: '"Follow me on"', description: 'Label before the link.' },
      { name: 'linkText', type: 'string', default: '"X"', description: 'Anchor text that opens on click.' },
      { name: 'href', type: 'string', default: '""', description: 'Custom profile URL. Empty uses x.com/username.' },
      {
        name: 'enableLinkTilt',
        type: 'boolean',
        default: 'true',
        description: 'Tilts the card slightly while the link itself is hovered.'
      },
      {
        name: 'linkTiltMaxRotate',
        type: 'number',
        default: '5',
        description: 'Maximum link-hover tilt in degrees.'
      },
      {
        name: 'enableCardTilt',
        type: 'boolean',
        default: 'true',
        description: '3D tilt that follows the pointer across the open card.'
      },
      {
        name: 'cardTiltMaxRotate',
        type: 'number',
        default: '5',
        description: 'Maximum card-hover tilt in degrees.'
      },
      {
        name: 'dark',
        type: 'boolean',
        default: 'false',
        description: 'Dark surface for the card. Set it from your theme provider.'
      },
      { name: 'className', type: 'string', default: '""', description: 'Extra classes for the root or static card.' },
      { name: 'popoverClassName', type: 'string', default: '""', description: 'Extra classes for the card.' },
      { name: 'linkClassName', type: 'string', default: '""', description: 'Extra classes for the anchor.' },
      { name: 'labelClassName', type: 'string', default: '""', description: 'Extra classes for the label.' }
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
            alignItems={staticCard ? 'center' : 'flex-end'}
            justifyContent="center"
            bg={panel}
            color={ink}
            pb={staticCard ? 0 : '104px'}
            px={6}
          >
            <TwitterCard
              username={username}
              name={name}
              avatarUrl={avatar}
              bannerUrl="/assets/demo/night-landscape.webp"
              staticCard={staticCard}
              joinedDate="Joined November 2024"
              year={2026}
              profileData={TWITTER_PROFILE}
              text={text}
              linkText={linkText}
              enableLinkTilt={enableLinkTilt}
              linkTiltMaxRotate={linkTiltMaxRotate}
              enableCardTilt={enableCardTilt}
              cardTiltMaxRotate={cardTiltMaxRotate}
              dark={dark}
            />
          </Box>

          <Customize>
            <PreviewSwitch
              title="Static Card"
              isChecked={staticCard}
              onChange={value => updateProp('staticCard', value)}
            />
            <PreviewInput title="Label" value={text} maxLength={24} onChange={value => updateProp('text', value)} />
            <PreviewInput
              title="Link Text"
              value={linkText}
              maxLength={16}
              onChange={value => updateProp('linkText', value)}
            />
            <PreviewSwitch
              title="Link Tilt"
              isChecked={enableLinkTilt}
              onChange={value => updateProp('enableLinkTilt', value)}
            />
            <PreviewSlider
              title="Link Rotate"
              min={0}
              max={15}
              step={1}
              value={linkTiltMaxRotate}
              valueUnit="°"
              isDisabled={!enableLinkTilt}
              onChange={value => updateProp('linkTiltMaxRotate', value)}
            />
            <PreviewSwitch
              title="Card Tilt"
              isChecked={enableCardTilt}
              onChange={value => updateProp('enableCardTilt', value)}
            />
            <PreviewSlider
              title="Card Rotate"
              min={0}
              max={15}
              step={1}
              value={cardTiltMaxRotate}
              valueUnit="°"
              isDisabled={!enableCardTilt}
              onChange={value => updateProp('cardTiltMaxRotate', value)}
            />
          </Customize>

          <PropTable data={propData} />
        </PreviewTab>

        <CodeTab>
          <CodeExample codeObject={twitterCard} componentName="TwitterCard" />
        </CodeTab>
      </TabsLayout>
    </ComponentPropsProvider>
  );
};

export default TwitterCardDemo;
