import { MDXProvider } from '@mdx-js/react';
import { SearchProvider } from '../../components/context/SearchContext/SearchContext';
import { OptionsProvider } from '../../components/context/OptionsContext/OptionsContext';
import { TransitionProvider } from '../../components/context/TransitionContext/TransitionContext';
import { InstallationProvider } from '../../components/context/InstallationContext/InstallationContext';
import { MdxA, MdxH2, MdxH3, MdxLi, MdxP, MdxPre, MdxUl } from '../docs/mdxComponents';

const mdxComponents = {
  h2: MdxH2,
  h3: MdxH3,
  p: MdxP,
  ul: MdxUl,
  li: MdxLi,
  a: MdxA,
  pre: MdxPre
};

export default function Providers({ children }) {
  return (
    <MDXProvider components={mdxComponents}>
      <SearchProvider>
        <OptionsProvider>
          <TransitionProvider>
            <InstallationProvider>{children}</InstallationProvider>
          </TransitionProvider>
        </OptionsProvider>
      </SearchProvider>
    </MDXProvider>
  );
}
