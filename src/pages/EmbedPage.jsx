import { Suspense, lazy, useEffect, useLayoutEffect, useMemo } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { componentMap } from '../constants/Components';
import { findComponentBySlug } from '../utils/routeMatch';
import usePageSEO from '../hooks/usePageSEO';
import { EMBED_READY_TYPE } from '../utils/embed';

const lazyComponentCache = new Map();

const getLazyComponent = (slug, factory) => {
  if (!lazyComponentCache.has(slug)) lazyComponentCache.set(slug, lazy(factory));
  return lazyComponentCache.get(slug);
};

const EmbedPage = () => {
  const { category, subcategory } = useParams();
  const { pathname, search } = useLocation();
  const match = findComponentBySlug(subcategory);
  const factory = category !== 'get-started' ? componentMap[subcategory] : null;

  usePageSEO({
    title: 'Kinora component preview',
    description: 'An embeddable Kinora component preview.',
    path: pathname,
    robots: 'noindex, nofollow'
  });

  useLayoutEffect(() => {
    document.body.classList.add('embed-mode');
    document.documentElement.dataset.embed = 'true';
    return () => {
      document.body.classList.remove('embed-mode');
      delete document.documentElement.dataset.embed;
    };
  }, []);

  useEffect(() => {
    if (window.parent === window) return;
    window.parent.postMessage({ type: EMBED_READY_TYPE, component: subcategory, category }, '*');
  }, [category, subcategory]);

  const Demo = useMemo(() => (factory ? getLazyComponent(subcategory, factory) : null), [factory, subcategory]);

  if (!factory || !Demo) {
    return (
      <main className="embed-missing">
        <p>This component is not available to embed.</p>
      </main>
    );
  }

  if (match && match.path !== `/${category}/${subcategory}`) {
    return <Navigate to={{ pathname: `/embed${match.path}`, search }} replace />;
  }

  return (
    <div className="embed-shell">
      <Suspense fallback={null}>
        <Demo />
      </Suspense>
    </div>
  );
};

export default EmbedPage;
