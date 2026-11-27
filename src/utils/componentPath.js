import { componentMetadata } from '../constants/Information.js';

export const slugify = str => (str || '').replace(/\s+/g, '-').toLowerCase();

export const fromPascal = str =>
  (str || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .trim();

export const componentPath = (key, basePath = '') => {
  const [category, component] = String(key || '').split('/');
  if (!category || !component) return basePath || '/';
  return `${basePath}/${slugify(fromPascal(category))}/${slugify(fromPascal(component))}`;
};

export const visibleComponentKeys = () =>
  Object.keys(componentMetadata).filter(key => !componentMetadata[key].hidden);

export const pickRandomComponent = (random = Math.random) => {
  const keys = visibleComponentKeys();
  if (!keys.length) return null;
  return keys[Math.min(keys.length - 1, Math.floor(random() * keys.length))];
};
