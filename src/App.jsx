import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes, useLocation } from 'react-router-dom';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v6';
import Providers from './components/layout/Providers';
import RouteErrorBoundary from './components/common/RouteErrorBoundary';
import SkipLink from './components/common/SkipLink';
import LiveRegion from './components/common/LiveRegion';
import { ActiveRouteProvider } from './components/context/ActiveRouteContext/ActiveRouteContext';
import usePrefetchOnIntent from './hooks/usePrefetchOnIntent';

const loadLanding = () => import('./pages/LandingPage');
const loadDocs = () => import('./routes/DocsRoutes');
const loadShowcase = () => import('./pages/ShowcasePage');
const loadKit = () => import('./pages/KitPage');
const loadSponsors = () => import('./pages/SponsorsPage');
const loadAiVisibility = () => import('./pages/AiVisibilityPage');
const loadStudio = () => import('./pages/StudioPage');
const loadEmbed = () => import('./pages/EmbedPage');
const loadExtra = () => import('./routes/ExtraRoutes');
const loadChakra = () => import('./components/setup/ChakraScope');

const LandingPage = lazy(loadLanding);
const DocsRoute = lazy(() => loadDocs().then(module => ({ default: module.DocsRoute })));
const CategoryIndexRoute = lazy(() => loadDocs().then(module => ({ default: module.CategoryIndexRoute })));
const FavoritesRoute = lazy(() => loadDocs().then(module => ({ default: module.FavoritesRoute })));
const ShowcasePage = lazy(loadShowcase);
const KitPage = lazy(loadKit);
const SponsorsPage = lazy(loadSponsors);
const AiVisibilityPage = lazy(loadAiVisibility);
const StudioPage = lazy(loadStudio);
const EmbedPage = lazy(loadEmbed);
const CompareRoute = lazy(() => loadExtra().then(module => ({ default: module.CompareRoute })));
const WhatsNewRoute = lazy(() => loadExtra().then(module => ({ default: module.WhatsNewRoute })));
const CollectionsRoute = lazy(() => loadExtra().then(module => ({ default: module.CollectionsRoute })));
const CollectionRoute = lazy(() => loadExtra().then(module => ({ default: module.CollectionRoute })));
const PlaygroundRoute = lazy(() => loadExtra().then(module => ({ default: module.PlaygroundRoute })));
// Development only: renders the reference Pro block from `pro-src/` at /pro-pricing. In a build
// `import.meta.env.DEV` is `false`, so Rollup drops the import and the route never ships.
const ProPricingRoute = import.meta.env.DEV ? lazy(() => import('./pages/ProPricingPage')) : null;
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdventGift = lazy(() => import('./components/common/AdventCalendar/AdventGift'));
const ChakraScope = lazy(loadChakra);

const withChakra = load => () => Promise.all([load(), loadChakra()]);

const PREFETCH_RULES = [
  { test: path => path === '/showcase', load: withChakra(loadShowcase) },
  { test: path => path === '/kit', load: withChakra(loadKit) },
  { test: path => path === '/sponsors', load: withChakra(loadSponsors) },
  { test: path => path === '/pages/studio', load: withChakra(loadStudio) },
  { test: path => path.startsWith('/pages'), load: withChakra(loadAiVisibility) },
  { test: path => /^\/(compare|collections|whats-new)/.test(path), load: withChakra(loadExtra) },
  { test: path => path !== '/', load: withChakra(loadDocs) }
];

function AppContent() {
  usePrefetchOnIntent(PREFETCH_RULES);
  const { pathname } = useLocation();
  const landing = pathname === '/';
  const embed = pathname.startsWith('/embed/');
  const [showGift, setShowGift] = useState(landing);

  useEffect(() => {
    if (embed) {
      setShowGift(false);
      return undefined;
    }
    if (landing) {
      setShowGift(true);
      return undefined;
    }
    const id = window.setTimeout(() => setShowGift(true), 6000);
    return () => window.clearTimeout(id);
  }, [landing, embed]);
  const routes = (
    <Routes>
      <Route exact path="/" element={<LandingPage />} />
      <Route exact path="/showcase" element={<ShowcasePage />} />
      <Route exact path="/kit" element={<KitPage />} />
      <Route exact path="/sponsors" element={<SponsorsPage />} />
      <Route exact path="/pages/ai-visibility" element={<AiVisibilityPage />} />
      <Route exact path="/pages/studio" element={<StudioPage />} />
      <Route exact path="/changelog" element={<Navigate to="/get-started/changelog" replace />} />
      <Route path="/embed/:category/:subcategory" element={<EmbedPage />} />
      <Route path="/compare" element={<CompareRoute />} />
      <Route path="/whats-new" element={<WhatsNewRoute />} />
      <Route path="/collections" element={<CollectionsRoute />} />
      <Route path="/collections/:slug" element={<CollectionRoute />} />
      <Route path="/playground" element={<PlaygroundRoute />} />
      <Route path="/c/:category" element={<CategoryIndexRoute />} />
      <Route path="/c/:category/:subcategory" element={<DocsRoute prefix="/c" />} />
      <Route path="/:category/:subcategory" element={<DocsRoute />} />
      <Route path="/favorites" element={<FavoritesRoute />} />
      {ProPricingRoute && <Route exact path="/pro-pricing" element={<ProPricingRoute />} />}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );

  return (
    <>
      <SkipLink />
      <LiveRegion />
      <Providers>
        <RouteErrorBoundary key={pathname}>
          <Suspense fallback={null}>{landing ? routes : <ChakraScope>{routes}</ChakraScope>}</Suspense>
        </RouteErrorBoundary>
        {!embed && showGift && (
          <Suspense fallback={null}>
            <AdventGift />
          </Suspense>
        )}
      </Providers>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <NuqsAdapter>
        <ActiveRouteProvider>
          <AppContent />
        </ActiveRouteProvider>
      </NuqsAdapter>
    </Router>
  );
}
