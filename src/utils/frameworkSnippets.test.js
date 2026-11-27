import assert from 'node:assert/strict';
import test from 'node:test';
import { FRAMEWORKS, buildFrameworkSnippet, frameworkLanguage } from './frameworkSnippets.js';

const usage = `import SplitText from './SplitText';

<SplitText text="Hello" duration={1.2} />`;

test('React keeps the usage snippet as written', () => {
  assert.equal(buildFrameworkSnippet(usage, 'SplitText', 'react'), usage);
  assert.equal(buildFrameworkSnippet('', 'SplitText', 'react'), '');
});

test('Next.js adds a client directive once', () => {
  assert.match(buildFrameworkSnippet(usage, 'SplitText', 'next'), /^'use client';\n\nimport SplitText/);
  const withDirective = `'use client';\n\n${usage}`;
  assert.equal(buildFrameworkSnippet(withDirective, 'SplitText', 'next'), withDirective);
});

test('Astro moves imports into frontmatter and marks a client-only island', () => {
  const result = buildFrameworkSnippet(usage, 'SplitText', 'astro');
  assert.match(result, /^---\nimport SplitText from '\.\/SplitText';\n---\n\n<SplitText client:only="react"/);
  assert.equal((result.match(/^import /gm) || []).length, 1);
});

test('Astro survives a snippet without a matching component tag', () => {
  const result = buildFrameworkSnippet(usage, 'Missing', 'astro');
  assert.match(result, /^---/);
  assert.match(result, /<SplitText text="Hello"/);
  assert.doesNotMatch(result, /client:only/);
});

test('Astro keeps module-level callbacks in frontmatter', () => {
  const withCallback = `import SplitText from './SplitText';

const onDone = () => console.log('done');

<SplitText onComplete={onDone} />`;
  const result = buildFrameworkSnippet(withCallback, 'SplitText', 'astro');
  assert.match(result, /^---\nimport SplitText from '\.\/SplitText';\nconst onDone/);
  assert.match(result, /---\n\n<SplitText client:only="react"/);
  assert.doesNotMatch(result.split('---\n\n')[1], /const onDone/);
});

test('framework metadata stays in sync with the UI tabs', () => {
  assert.deepEqual(
    FRAMEWORKS.map(item => item.id),
    ['react', 'next', 'astro']
  );
  assert.equal(frameworkLanguage('astro'), 'jsx');
  assert.equal(frameworkLanguage('next'), 'jsx');
  assert.equal(frameworkLanguage('unknown'), 'jsx');
});
