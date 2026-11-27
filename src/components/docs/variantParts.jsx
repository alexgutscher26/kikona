import { useOptions } from '../context/OptionsContext/useOptions';
import CommandList from '../../docs/CommandList';

const FLAVOURS = [
  { language: 'JavaScript', variants: ['JS-CSS', 'JS-TW'] },
  { language: 'TypeScript', variants: ['TS-CSS', 'TS-TW'] }
];

const useVariant = () => {
  const { languagePreset, stylePreset } = useOptions();
  const language = languagePreset === 'TS' ? 'TS' : 'JS';
  const variant = `${language}-${stylePreset === 'TW' ? 'TW' : 'CSS'}`;
  return { language, variant };
};

/** The 2×2 grid of flavours, with the reader's preference highlighted. */
export const FlavourGrid = () => {
  const { variant } = useVariant();

  return (
    <div className="docs-intro-flavours" aria-hidden="true">
      <span />
      <span className="docs-intro-flavour-head">CSS</span>
      <span className="docs-intro-flavour-head">Tailwind</span>
      {FLAVOURS.map(row => (
        <div className="docs-intro-flavour-row" key={row.language}>
          <span className="docs-intro-flavour-lang">{row.language}</span>
          {row.variants.map(name => (
            <code key={name} className={`docs-intro-flavour${name === variant ? ' is-active' : ''}`}>
              {name}
            </code>
          ))}
        </div>
      ))}
    </div>
  );
};

/** The install command for the reader's configured flavour. */
export const VariantCommands = ({ component = 'SplitText', cli = 'both' }) => {
  const { variant } = useVariant();
  const commands = [
    { key: 'shadcn', label: 'shadcn', command: `npx shadcn@latest add @kinora/${component}-${variant}` },
    {
      key: 'jsrepo',
      label: 'jsrepo',
      command: `npx jsrepo@latest add https://kinora.dev/r/${component}-${variant}`
    }
  ];

  return <CommandList items={cli === 'shadcn' ? commands.slice(0, 1) : commands} />;
};

/** The file name a copied component gets, matching the reader's language preference. */
export const VariantFileName = ({ component = 'SplitText' }) => {
  const { language } = useVariant();
  return (
    <code>
      {component}.{language === 'TS' ? 'tsx' : 'jsx'}
    </code>
  );
};
