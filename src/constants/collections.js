export const collections = [
  {
    slug: 'starter-pack',
    title: 'Starter pack',
    description:
      'Eight pieces that cover the first screen of most sites: a headline, a card, a tooltip and a background.',
    keys: [
      'TextAnimations/BlurText',
      'TextAnimations/ShinyText',
      'Components/SpotlightCard',
      'Components/MagicBento',
      'Animations/GlareHover',
      'Components/AnimatedTooltip',
      'Backgrounds/SoftAurora',
      'Micro/CopyButton'
    ]
  },
  {
    slug: 'hero-ready-backgrounds',
    title: 'Hero-ready backgrounds',
    description: 'Full-bleed, looping backgrounds that stay quiet enough for a headline and a call to action on top.',
    keys: [
      'Backgrounds/SoftAurora',
      'Backgrounds/Galaxy',
      'Backgrounds/Particles',
      'Backgrounds/Silk',
      'Backgrounds/Grainient',
      'Backgrounds/LightRays',
      'Backgrounds/Waves',
      'Backgrounds/Hyperspeed'
    ]
  },
  {
    slug: 'micro-interactions',
    title: 'Micro-interactions',
    description:
      'Small state changes that make an interface feel considered: copies, toggles, sliders and confirmations.',
    keys: [
      'Micro/CopyButton',
      'Micro/SwipeRow',
      'Micro/WakeSlider',
      'Micro/BellToggle',
      'Micro/SquishSwitch',
      'Micro/PulseHeart',
      'Micro/HoldButton',
      'Micro/SpringCheck'
    ]
  }
];

export const getCollection = slug => collections.find(collection => collection.slug === slug) ?? null;
