import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCodeSandboxUrl,
  buildComponentFile,
  buildSandboxFiles,
  componentFileName,
  fileExtension,
  withStylesheetImport
} from './exportPreset.js';
import { compressToEncodedURIComponent } from './lzString.js';

test('file names follow the selected language', () => {
  assert.equal(fileExtension('JS'), 'jsx');
  assert.equal(fileExtension('TS'), 'tsx');
  assert.equal(fileExtension(undefined), 'jsx');
  assert.equal(componentFileName('WakeSlider', 'TS'), 'WakeSlider.tsx');
});

test('the stylesheet import lands after the client directive', () => {
  assert.equal(
    withStylesheetImport("'use client';\n\nexport default function X() {}", 'X'),
    "'use client';\nimport './X.css';\n\nexport default function X() {}"
  );
  assert.equal(
    withStylesheetImport('export default function X() {}', 'X'),
    "import './X.css';\nexport default function X() {}"
  );
  assert.equal(
    withStylesheetImport("import './X.css';\nexport default function X() {}", 'X'),
    "import './X.css';\nexport default function X() {}"
  );
});

test('a downloaded component carries the variant, docs and usage header', () => {
  const content = buildComponentFile({
    componentName: 'WakeSlider',
    source: "'use client';\n\nexport default function WakeSlider() {}",
    css: '.wake { color: red; }',
    language: 'TS',
    dependencies: 'motion',
    usage: '<WakeSlider bars={32} />',
    docsUrl: '/micro/wake-slider'
  });

  assert.match(content, /Variant: TS-CSS/);
  assert.match(content, /Docs: https:\/\/kinora\.dev\/micro\/wake-slider/);
  assert.match(content, /Dependencies: motion/);
  assert.match(content, /\* <WakeSlider bars=\{32\} \/>/);
  // The stylesheet is a separate download, not inlined into the component.
  assert.doesNotMatch(content, /\.wake \{ color: red; \}/);

  const directive = content.indexOf("'use client';");
  const stylesheet = content.indexOf("import './WakeSlider.css';");
  const body = content.indexOf('export default function WakeSlider');
  assert.ok(directive > -1 && stylesheet > directive && body > stylesheet);
});

test('a Tailwind export has no stylesheet import', () => {
  const content = buildComponentFile({
    componentName: 'SplitText',
    source: 'export default function SplitText() {}',
    css: '',
    language: 'JS',
    dependencies: '',
    usage: '<SplitText text="Hello" />',
    docsUrl: '/text-animations/split-text'
  });

  assert.match(content, /Variant: JS-TW/);
  assert.match(content, /Dependencies: none/);
  assert.doesNotMatch(content, /import '\.\/SplitText\.css'/);
});

test('sandbox files form a runnable create-react-app project', () => {
  const files = buildSandboxFiles({
    componentName: 'WakeSlider',
    source: 'export default function WakeSlider() {}',
    css: '.wake { color: red; }',
    language: 'TS',
    dependencies: 'motion, three',
    usage: "import WakeSlider from './WakeSlider';\n\n<div>\n  <WakeSlider bars={32} />\n</div>",
    docsUrl: '/micro/wake-slider'
  });

  assert.deepEqual(Object.keys(files).sort(), [
    'package.json',
    'public/index.html',
    'src/App.jsx',
    'src/WakeSlider.css',
    'src/WakeSlider.tsx',
    'src/index.css',
    'src/index.js'
  ]);

  const pkg = JSON.parse(files['package.json']);
  assert.equal(pkg.dependencies.react, '^18.3.1');
  assert.equal(pkg.dependencies.motion, 'latest');
  assert.equal(pkg.dependencies.three, 'latest');
  assert.equal(pkg.devDependencies['react-scripts'], '5.0.1');

  // The usage's own import is stripped; App imports the component and the CSS.
  assert.equal(files['src/App.jsx'].match(/^import /gm).length, 2);
  assert.match(files['src/App.jsx'], /<WakeSlider bars=\{32\} \/>/);
  assert.match(files['src/App.jsx'], /className="sandbox-stage"/);
  assert.match(files['src/WakeSlider.tsx'], /import '\.\/WakeSlider\.css';/);
  assert.equal(files['src/WakeSlider.css'], '.wake { color: red; }');
});

test('CodeSandbox links compress the same file map', () => {
  const url = buildCodeSandboxUrl({ 'src/App.jsx': 'export default 1;', 'package.json': '{}' });

  assert.match(url, /^https:\/\/codesandbox\.io\/api\/v1\/sandboxes\/define\?parameters=/);
  assert.match(url, /&file=%2Fsrc%2FApp\.jsx$/);
  assert.ok(url.length > 80);
});

test('the LZ compressor matches the upstream vectors', () => {
  assert.equal(compressToEncodedURIComponent(''), 'Q');
  assert.equal(compressToEncodedURIComponent('A'), 'IJA');
  assert.equal(compressToEncodedURIComponent('Hello world'), 'BIUwNmD2AEDukCcwBMg');
});
