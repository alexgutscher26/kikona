import assert from 'node:assert/strict';
import test from 'node:test';

import { inferCategory, isNaturalLanguageQuery, rankNaturalLanguage } from './naturalLanguageSearch.js';

const ITEMS = [
  {
    title: 'Silk',
    categoryLabel: 'Backgrounds',
    description: 'Glossy silk folds with a dark satin look and glowing highlights.',
    tags: ['webgl', 'glow', 'dark'],
    props: ['color', 'sheen', 'lightMode']
  },
  {
    title: 'DarkVeil',
    categoryLabel: 'Backgrounds',
    description: 'A dark, smoky veil that drifts behind your content.',
    tags: ['webgl', 'dark', 'smoke'],
    props: ['speed']
  },
  {
    title: 'SplitText',
    categoryLabel: 'Text Animations',
    description: 'Splits text into characters for a staggered entrance.',
    tags: ['text', 'reveal'],
    props: ['text', 'by']
  },
  {
    title: 'ClickSpark',
    categoryLabel: 'Animations',
    description: 'Bursts of glowing sparks at every click.',
    tags: ['click', 'glow'],
    props: ['sparkColor']
  }
];

test('recognizes conversational queries but not short search terms', () => {
  assert.equal(isNaturalLanguageQuery('find me a dark glowing background'), true);
  assert.equal(isNaturalLanguageQuery('something with a glow'), true);
  assert.equal(isNaturalLanguageQuery('dark glowing background'), true);
  assert.equal(isNaturalLanguageQuery('silk'), false);
  assert.equal(isNaturalLanguageQuery('spotlightColor'), false);
});

test('infers a category from the request', () => {
  assert.equal(inferCategory('find me a dark glowing background'), 'Backgrounds');
  assert.equal(inferCategory('typewriter heading'), 'Text Animations');
  assert.equal(inferCategory('button micro interaction'), 'Micro');
  assert.equal(inferCategory('something shiny'), null);
});

test('ranks backgrounds above other categories for a background request', () => {
  const results = rankNaturalLanguage(ITEMS, 'find me a dark glowing background');
  assert.equal(results[0].item.title, 'Silk');
  assert.ok(results.every(({ item }) => item.categoryLabel === 'Backgrounds'));
  assert.ok(results[0].reasons.some(reason => reason === 'tag:dark' || reason === 'tag:glow'));
});

test('matches tags and descriptions without requiring every word', () => {
  const results = rankNaturalLanguage(ITEMS, 'I need something with glowing sparks');
  const titles = results.map(({ item }) => item.title);
  assert.ok(titles.includes('ClickSpark'));
  assert.ok(titles.includes('Silk'));
  assert.equal(results[0].item.title, 'ClickSpark');
});

test('returns nothing when no keyword matches', () => {
  assert.deepEqual(rankNaturalLanguage(ITEMS, 'something with a submarine'), []);
});
