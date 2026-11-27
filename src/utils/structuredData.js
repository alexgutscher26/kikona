import { SITE_URL } from './siteSeo.js';

const absoluteUrl = path => `${SITE_URL}${path === '/' ? '/' : path}`;
const organization = {
  '@type': 'Organization',
  name: 'Kinora',
  url: SITE_URL
};

const breadcrumbNode = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path)
  }))
});

export const buildBreadcrumbList = items => ({
  '@context': 'https://schema.org',
  ...breadcrumbNode(items)
});

const latestDate = dates => dates.filter(Boolean).sort().at(-1);

export const buildComponentStructuredData = ({
  name,
  title,
  description,
  path,
  image,
  imageAlt,
  category,
  datePublished,
  dateModified
}) => {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image || '/og.jpg');
  const categoryUrl = absoluteUrl(category?.path || '/get-started/index');
  const softwareId = `${url}#software`;
  const articleId = `${url}#article`;
  const breadcrumb = [
    { name: 'Home', path: '/' },
    { name: category?.name || 'Components', path: category?.path || '/get-started/index' },
    { name, path }
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        '@id': softwareId,
        name,
        description,
        url,
        image: imageUrl,
        codeRepository: 'https://github.com/kinora-ui/kinora',
        programmingLanguage: ['JavaScript', 'TypeScript'],
        runtimePlatform: 'React',
        license: 'https://github.com/kinora-ui/kinora/blob/main/LICENSE.md',
        isPartOf: {
          '@type': 'CollectionPage',
          name: category?.name || 'Components',
          url: categoryUrl
        },
        mainEntityOfPage: { '@id': url },
        ...(datePublished ? { dateCreated: datePublished } : {}),
        ...(dateModified ? { dateModified } : {})
      },
      {
        '@type': 'TechArticle',
        '@id': articleId,
        headline: title || name,
        description,
        url,
        image: {
          '@type': 'ImageObject',
          url: imageUrl,
          caption: imageAlt || name
        },
        articleSection: category?.name || 'Components',
        about: { '@id': softwareId },
        mainEntity: { '@id': softwareId },
        author: organization,
        publisher: organization,
        mainEntityOfPage: { '@id': url },
        ...(datePublished ? { datePublished } : {}),
        ...(dateModified ? { dateModified } : {})
      },
      breadcrumbNode(breadcrumb)
    ]
  };
};

export const buildCategoryStructuredData = ({ heading, description, path }) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: heading,
      description,
      url: absoluteUrl(path),
      isPartOf: {
        '@type': 'WebSite',
        name: 'Kinora',
        url: SITE_URL
      }
    },
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: heading, path }
    ])
  ]
});

export const serializeJsonLd = value => JSON.stringify(value).replace(/</g, '\\u003c');

export const getLatestComponentDate = meta =>
  latestDate([meta?.added, ...(meta?.updates ?? []).map(update => update.date)]);
