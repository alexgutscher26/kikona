import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Box, Flex, Text } from '@chakra-ui/react';
import { toast } from 'sonner';
import Navbar from '../components/landingnew/Navbar/Navbar';
import Footer from '../components/landingnew/Footer/Footer';
import KitBuilder from '../components/common/KitBuilder';
import usePageSEO from '../hooks/usePageSEO';
import useScrollToTop from '../hooks/useScrollToTop';
import { componentMetadata } from '../constants/Information';
import { PAGE_METADATA } from '../constants/pageMetadata';
import { addSavedComponent } from '../utils/favorites';
import { parseKitSearch } from '../utils/kitShare';
import '../css/kit-page.css';

const KitPage = () => {
  useScrollToTop();
  usePageSEO({ ...PAGE_METADATA['/kit'], path: '/kit' });
  const { search } = useLocation();
  const { items, variant } = useMemo(() => parseKitSearch(search), [search]);
  const componentKeys = useMemo(() => items.filter(key => componentMetadata[key]), [items]);
  const missing = items.length - componentKeys.length;

  const saveToFavorites = () => {
    for (const key of componentKeys) addSavedComponent(key);
    toast.success(`Saved ${componentKeys.length} ${componentKeys.length === 1 ? 'component' : 'components'}`);
  };

  return (
    <>
      <Navbar showDocs />
      <main id="main-content" className="kit-page" tabIndex={-1}>
        <div className="kit-page-head">
          <Text className="kit-page-eyebrow">Shared with Kinora</Text>
          <h1 className="kit-page-title">A kit of components</h1>
          <p className="kit-page-subtitle">
            A read-only list with its dependencies and install commands. Save it to your own favorites to keep editing.
          </p>
        </div>

        {componentKeys.length ? (
          <>
            <Flex className="kit-page-actions" gap="12px" align="center" wrap="wrap">
              <Text className="kit-page-count">
                {componentKeys.length} {componentKeys.length === 1 ? 'component' : 'components'}
                {missing ? ` · ${missing} unavailable` : ''}
              </Text>
              <button type="button" onClick={saveToFavorites}>
                Save to my favorites
              </button>
              <Link to="/get-started/index" className="kit-page-browse">
                Browse all components
              </Link>
            </Flex>

            <KitBuilder componentKeys={componentKeys} defaultVariant={variant} title="Shared kit" />

            <Box className="kit-page-list" aria-label="Components in this kit">
              {componentKeys.map(key => {
                const meta = componentMetadata[key];
                return (
                  <Link key={key} to={new URL(meta.docsUrl).pathname} className="kit-page-item">
                    <span className="kit-page-item-name">{meta.name}</span>
                    <span className="kit-page-item-category">{meta.category}</span>
                  </Link>
                );
              })}
            </Box>
          </>
        ) : (
          <Box className="kit-page-empty">
            <Text className="kit-page-empty-title">This kit is empty.</Text>
            <Text className="kit-page-empty-text">
              The link may be incomplete, or its components are no longer in the catalogue.
            </Text>
            <Link to="/favorites" className="kit-page-browse">
              Go to your favorites
            </Link>
          </Box>
        )}
      </main>
      <Footer />
    </>
  );
};

export default KitPage;
