import CodeBlock from '../../docs/CodeBlock';

const childText = node => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(childText).join('');
  return childText(node.props?.children);
};

const languageOf = node => {
  const className = node?.props?.className ?? '';
  const match = /language-([\w-]+)/.exec(className);
  return match ? match[1] : null;
};

/**
 * Fenced code blocks keep the site's highlighter: MDX hands us `<pre><code>`, and this turns it into
 * the same `CodeBlock` the JSX pages use.
 */
export const MdxPre = ({ children }) => <CodeBlock language={languageOf(children)}>{childText(children)}</CodeBlock>;

/**
 * Markdown elements map to the existing `docs-*` classes, so a new page can be written as plain
 * Markdown and still look like the rest of the docs.
 */
export const MdxH2 = props => <h2 className="docs-section-title" {...props} />;
export const MdxH3 = props => <h3 className="docs-subtitle" {...props} />;
export const MdxP = props => <p className="docs-paragraph" {...props} />;
export const MdxUl = props => <ul className="docs-list" {...props} />;
export const MdxLi = props => <li className="docs-list-item" {...props} />;
export const MdxA = props => <a className="docs-inline-link" {...props} />;
