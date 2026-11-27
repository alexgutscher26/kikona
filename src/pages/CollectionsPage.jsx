import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/common/Breadcrumbs';
import BackToTopButton from '../components/common/BackToTopButton';
import ComponentList from '../components/common/ComponentList';
import ResponsivePoster from '../components/common/ResponsivePoster';
import { collections, getCollection } from '../constants/collections';
import { componentMetadata } from '../constants/Information';
import usePageSEO from '../hooks/usePageSEO';
import { mediaUrl } from '../utils/media';

const posterFor = key => {
  const meta = componentMetadata[key];
  if (!meta?.videoUrl) return '';
  return mediaUrl(meta.videoUrl.replace(/\.(webm|mp4)$/i, ''));
};

export const CollectionsPage = () => {
  usePageSEO(
    {
      title: 'Collections | Kinora',
      description: 'Curated sets of Kinora components: a starter pack, hero-ready backgrounds and micro-interactions.',
      path: '/collections'
    },
    {}
  );

  return (
    <>
      <header className="collections-header page-transition-fade">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Collections', path: '/collections' }
          ]}
        />
        <h1 className="collections-title">Collections</h1>
        <p className="collections-intro">
          Curated sets that work well together, so you do not have to start from a blank catalogue.
        </p>
      </header>

      <div className="collections-grid">
        {collections.map(collection => {
          const base = posterFor(collection.keys[0]);
          return (
            <Link key={collection.slug} to={`/collections/${collection.slug}`} className="collections-card">
              <span className="collections-card-media">{base ? <ResponsivePoster base={base} /> : null}</span>
              <span className="collections-card-body">
                <span className="collections-card-title">{collection.title}</span>
                <span className="collections-card-description">{collection.description}</span>
                <span className="collections-card-count">
                  {collection.keys.length} {collection.keys.length === 1 ? 'component' : 'components'}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <BackToTopButton />
    </>
  );
};

export const CollectionPage = () => {
  const { slug } = useParams();
  const collection = getCollection(slug);

  usePageSEO(
    {
      title: collection ? `${collection.title} | Kinora` : 'Collection not found | Kinora',
      description: collection?.description ?? 'This collection does not exist.',
      path: `/collections/${slug ?? ''}`,
      robots: collection ? 'index, follow' : 'noindex, follow'
    },
    {}
  );

  if (!collection) {
    return (
      <>
        <header className="collections-header">
          <Breadcrumbs
            items={[
              { name: 'Home', path: '/' },
              { name: 'Collections', path: '/collections' },
              { name: 'Not found', path: `/collections/${slug ?? ''}` }
            ]}
          />
          <h1 className="collections-title">Collection not found</h1>
        </header>
        <p className="collections-intro">
          <Link to="/collections">Browse every collection</Link> instead.
        </p>
      </>
    );
  }

  return (
    <ComponentList
      title={collection.title}
      breadcrumbs={[
        { name: 'Home', path: '/' },
        { name: 'Collections', path: '/collections' },
        { name: collection.title, path: `/collections/${collection.slug}` }
      ]}
      list={collection.keys}
      hasFavoriteButton
      showCategoryFilter={false}
      showDirectory
    />
  );
};
