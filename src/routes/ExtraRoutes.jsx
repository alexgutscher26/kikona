import { lazy, Suspense } from 'react';
import SidebarLayout from '../components/layout/SidebarLayout';

const ComparePage = lazy(() => import('../pages/ComparePage'));
const WhatsNewPage = lazy(() => import('../pages/WhatsNewPage'));
const CollectionsPage = lazy(() =>
  import('../pages/CollectionsPage').then(module => ({ default: module.CollectionsPage }))
);
const CollectionPage = lazy(() =>
  import('../pages/CollectionsPage').then(module => ({ default: module.CollectionPage }))
);
const PlaygroundPage = lazy(() => import('../pages/PlaygroundPage'));

const shell = content => (
  <SidebarLayout>
    <Suspense fallback={null}>{content}</Suspense>
  </SidebarLayout>
);

export const CompareRoute = () => shell(<ComparePage />);
export const WhatsNewRoute = () => shell(<WhatsNewPage />);
export const CollectionsRoute = () => shell(<CollectionsPage />);
export const CollectionRoute = () => shell(<CollectionPage />);
export const PlaygroundRoute = () => shell(<PlaygroundPage />);
