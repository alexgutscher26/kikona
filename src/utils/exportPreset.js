/**
 * Code export: a drop-in component file, a runnable StackBlitz project and a
 * CodeSandbox definition built from the same file set.
 *
 * The sandbox always uses the CSS variant. Tailwind would need a compiler and
 * a config inside the sandbox, while the CSS variant is self-contained and
 * produces the same demo.
 */

import { parseDependencies } from './dependencies.js';
import { compressToEncodedURIComponent } from './lzString.js';

const SITE_ORIGIN = 'https://kinora.dev';
const REACT_VERSION = '^18.3.1';
const REACT_SCRIPTS_VERSION = '5.0.1';

export const fileExtension = language => (String(language || 'JS').toUpperCase() === 'TS' ? 'tsx' : 'jsx');

export const componentFileName = (componentName, language) => `${componentName}.${fileExtension(language)}`;

const escapeComment = value => String(value ?? '').replace(/\*\//g, '*\\/');

const absoluteDocsUrl = docsUrl => {
  if (!docsUrl) return `${SITE_ORIGIN}/`;
  if (/^https?:\/\//i.test(docsUrl)) return docsUrl;
  return `${SITE_ORIGIN}${docsUrl.startsWith('/') ? '' : '/'}${docsUrl}`;
};

const indentBlock = (text, spaces) =>
  String(text || '')
    .split('\n')
    .map(line => (line.trim() ? `${' '.repeat(spaces)}${line}` : line))
    .join('\n');

/** Adds the sibling stylesheet import a downloaded CSS-variant file needs. */
export function withStylesheetImport(source, componentName) {
  if (!source || !componentName) return source;
  const importLine = `import './${componentName}.css';`;
  if (source.includes(importLine)) return source;

  const clientDirective = /^(['"])use client\1;?[ \t]*\r?\n/;
  if (clientDirective.test(source)) return source.replace(clientDirective, match => `${match}${importLine}\n`);
  return `${importLine}\n${source}`;
}

export function buildComponentFile({
  componentName,
  source,
  css,
  language,
  dependencies,
  usage,
  docsUrl
}) {
  const variant = `${String(language || 'JS').toUpperCase()}-${css ? 'CSS' : 'TW'}`;
  const deps = parseDependencies(dependencies);

  const header = [
    '/**',
    ` * <${componentName} /> — Kinora`,
    ` * Variant: ${variant}`,
    ` * Docs: ${absoluteDocsUrl(docsUrl)}`,
    ` * Dependencies: ${deps.length ? deps.join(', ') : 'none'}`,
    ' *',
    ' * Usage',
    ' * -----',
    ...String(usage || `<${componentName} />`)
      .split('\n')
      .map(line => ` * ${escapeComment(line)}`),
    ' *',
    ' * Generated from the Kinora playground. Keep this comment when you copy the file.',
    ' */'
  ].join('\n');

  const body = css ? withStylesheetImport(source, componentName) : source;
  return `${header}\n\n${body.trimEnd()}\n`;
}

const stripImports = usage =>
  String(usage || '')
    .replace(/^[ \t]*import[^\n]*\r?\n?/gm, '')
    .trim();

const buildAppFile = (componentName, usage) => {
  const body = stripImports(usage) || `<${componentName} />`;

  return `import ${componentName} from './${componentName}';
import './index.css';

export default function App() {
  return (
    <div className="sandbox-stage">
${indentBlock(body, 6)}
    </div>
  );
}
`;
};

const buildPackageJson = (componentName, dependencies) => {
  const deps = parseDependencies(dependencies);

  return `${JSON.stringify(
    {
      name: `kinora-${String(componentName || 'component')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .toLowerCase()}`,
      private: true,
      version: '0.0.0',
      dependencies: {
        react: REACT_VERSION,
        'react-dom': REACT_VERSION,
        ...Object.fromEntries(deps.map(dependency => [dependency, 'latest']))
      },
      devDependencies: {
        'react-scripts': REACT_SCRIPTS_VERSION
      },
      scripts: {
        start: 'react-scripts start',
        build: 'react-scripts build'
      },
      browserslist: {
        production: ['>0.2%', 'not dead', 'not op_mini all'],
        development: ['last 1 chrome version']
      }
    },
    null,
    2
  )}\n`;
};

const INDEX_CSS = `* {
  box-sizing: border-box;
}

html,
body,
#root {
  min-height: 100%;
}

body {
  margin: 0;
  font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
}

.sandbox-stage {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: #0b0b0f;
  color: #fff;
}
`;

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinora component</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

const INDEX_JS = `import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
`;

/**
 * Files for a runnable project. Paths are relative to the project root, which
 * is what both the StackBlitz POST API and CodeSandbox expect.
 */
export function buildSandboxFiles({
  componentName,
  source,
  css,
  language,
  dependencies,
  usage,
  docsUrl
}) {
  const componentFile = componentFileName(componentName, language);
  const files = {
    'package.json': buildPackageJson(componentName, dependencies),
    'public/index.html': INDEX_HTML,
    'src/index.js': INDEX_JS,
    'src/index.css': INDEX_CSS,
    'src/App.jsx': buildAppFile(componentName, usage),
    [`src/${componentFile}`]: buildComponentFile({
      componentName,
      source,
      css,
      language,
      dependencies,
      usage,
      docsUrl
    })
  };

  if (css) files[`src/${componentName}.css`] = css;

  return files;
}

export function downloadBlob(filename, blob) {
  if (typeof document === 'undefined' || !blob) return false;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

export function downloadText(filename, text, type = 'text/plain;charset=utf-8') {
  return downloadBlob(filename, new Blob([text], { type }));
}

/**
 * Downloads the component, and its stylesheet when the CSS variant was
 * selected. Two files are intentional: a single concatenated file would not
 * run.
 */
export function downloadPreset(options) {
  const { componentName, css, language } = options;
  if (!options.source) return false;

  const downloaded = downloadText(
    componentFileName(componentName, language),
    buildComponentFile(options)
  );

  if (css) {
    setTimeout(() => downloadText(`${componentName}.css`, css, 'text/css;charset=utf-8'), 150);
  }

  return downloaded;
}

const appendHiddenInput = (form, name, value) => {
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = name;
  input.value = value;
  form.appendChild(input);
};

/** StackBlitz's POST API: a form submission creates a project in a new tab. */
export function openStackBlitz(files, { title = 'Kinora component', file = 'src/App.jsx' } = {}) {
  if (typeof document === 'undefined') return false;

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = `https://stackblitz.com/run?file=${encodeURIComponent(file)}`;
  form.target = '_blank';
  form.style.display = 'none';

  for (const [path, content] of Object.entries(files)) {
    appendHiddenInput(form, `project[files][${path}]`, content);
  }
  appendHiddenInput(form, 'project[template]', 'create-react-app');
  appendHiddenInput(form, 'project[title]', title);

  document.body.appendChild(form);
  form.submit();
  form.remove();
  return true;
}

export function buildCodeSandboxUrl(files, { file = '/src/App.jsx' } = {}) {
  const payload = {
    files: Object.fromEntries(
      Object.entries(files).map(([path, content]) => [path.startsWith('/') ? path : `/${path}`, { content }])
    )
  };

  const parameters = compressToEncodedURIComponent(JSON.stringify(payload));
  return `https://codesandbox.io/api/v1/sandboxes/define?parameters=${parameters}&file=${encodeURIComponent(file)}`;
}

export function openCodeSandbox(files, options = {}) {
  if (typeof window === 'undefined') return false;
  window.open(buildCodeSandboxUrl(files, options), '_blank', 'noopener,noreferrer');
  return true;
}
