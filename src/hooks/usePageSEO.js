import { useEffect } from 'react';
import { DEFAULT_DESCRIPTION, HOME_SEO, SITE_URL } from '../utils/siteSeo';

const DEFAULT_IMAGE = '/og.jpg';
const DEFAULT_IMAGE_ALT = 'Kinora: free React components for creative websites.';

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setRouteRss = rss => {
  let link = document.head.querySelector('link[data-route-rss]');
  if (!rss) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('data-route-rss', '');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('type', 'application/rss+xml');
    document.head.appendChild(link);
  }
  link.setAttribute('href', `${SITE_URL}${rss}`);
  link.setAttribute('title', 'Kinora category feed');
};

const setRouteStructuredData = structuredData => {
  let script = document.getElementById('route-jsonld');
  if (!structuredData) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = 'route-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(structuredData).replace(/</g, '\\u003c');
};

/**
 * Keeps title, meta description, social tags and the canonical URL in sync
 * with the current route. Updates the existing tags in <head> in place, so
 * crawlers never see duplicates.
 */
const usePageSEO = (
  {
    title = HOME_SEO.title,
    description = DEFAULT_DESCRIPTION,
    path,
    image,
    imageAlt,
    robots = 'index, follow'
  },
  { structuredData = null, rss = null } = {}
) => {
  useEffect(() => {
    document.title = title || HOME_SEO.title;
    setMeta('property', 'og:title', title || HOME_SEO.title);
    setMeta('name', 'twitter:title', title || HOME_SEO.title);

    setMeta('name', 'description', description || DEFAULT_DESCRIPTION);
    setMeta('property', 'og:description', description || DEFAULT_DESCRIPTION);
    setMeta('name', 'twitter:description', description || DEFAULT_DESCRIPTION);
    setMeta('name', 'robots', robots);

    const url = `${SITE_URL}${path ?? window.location.pathname}`;
    setMeta('property', 'og:url', url);

    const imageUrl = `${SITE_URL}${image || DEFAULT_IMAGE}`;
    const alt = imageAlt || DEFAULT_IMAGE_ALT;
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:image', imageUrl);
    setMeta('property', 'og:image:alt', alt);
    setMeta('name', 'twitter:image:alt', alt);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('name', 'twitter:card', 'summary_large_image');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
    setRouteRss(rss);
    setRouteStructuredData(structuredData);
  }, [title, description, path, image, imageAlt, robots, structuredData, rss]);
};

export default usePageSEO;
