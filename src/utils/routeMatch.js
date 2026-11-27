import { CATEGORIES } from '../constants/Categories.js';

const toSlug = value => value.replace(/\s+/g, '-').toLowerCase();
const squash = value =>
  String(value || '')
    .toLowerCase()
    .replace(/\.html?$/, '')
    .replace(/[^a-z0-9]/g, '');

const bySlug = new Map();
for (const category of CATEGORIES) {
  const categorySlug = toSlug(category.name);
  for (const name of category.subcategories) {
    const slug = toSlug(name);
    bySlug.set(squash(slug), {
      key: `${category.name}/${name}`,
      name,
      category: category.name,
      slug,
      path: `/${categorySlug}/${slug}`,
      meta: null
    });
  }
}

export const findComponentBySlug = slug => bySlug.get(squash(slug)) || null;
