import { lazy, Suspense } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import SidebarLayout from '../components/layout/SidebarLayout';
const CategoryPage = lazy(() => import('../pages/CategoryPage'));
const CategoryIndexPage = lazy(() => import('../pages/CategoryIndexPage'));
const FavoritesPage = lazy(() => import('../pages/FavoritesPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));
import { CATEGORIES } from '../constants/Categories';
import { componentMap } from '../constants/Components';
import { toSlug } from '../utils/slug';
import { findComponentBySlug } from '../utils/routeMatch';

const DOCS_CATEGORIES = new Set(CATEGORIES.map(category => toSlug(category.name)));

export const DocsRoute = ({ prefix = '' }) => {
  const { category, subcategory } = useParams();
  const { search, hash } = useLocation();
  const match = findComponentBySlug(subcategory);

  if (match && match.path !== `/${category}/${subcategory}`) {
    return <Navigate to={{ pathname: `${prefix}${match.path}`, search, hash }} replace />;
  }

  if (subcategory === 'index' && category !== 'get-started' && DOCS_CATEGORIES.has(category)) {
    return <Navigate to={{ pathname: `/c/${category}`, search, hash }} replace />;
  }

  if (!DOCS_CATEGORIES.has(category) || (subcategory !== 'index' && !componentMap[subcategory])) {
    return (
      <Suspense fallback={null}>
        <NotFoundPage />
      </Suspense>
    );
  }

  return (
    <SidebarLayout>
      <Suspense fallback={null}>
        <CategoryPage />
      </Suspense>
    </SidebarLayout>
  );
};

export const CategoryIndexRoute = () => {
  const { category } = useParams();

  if (category === 'get-started' || !DOCS_CATEGORIES.has(category)) {
    return (
      <Suspense fallback={null}>
        <NotFoundPage />
      </Suspense>
    );
  }

  return (
    <SidebarLayout>
      <Suspense fallback={null}>
        <CategoryIndexPage />
      </Suspense>
    </SidebarLayout>
  );
};

export const FavoritesRoute = () => (
  <SidebarLayout>
    <Suspense fallback={null}>
      <FavoritesPage />
    </Suspense>
  </SidebarLayout>
);
