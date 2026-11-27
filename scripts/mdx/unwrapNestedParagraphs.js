/**
 * MDX parses the children of JSX elements as Markdown, so
 *
 *   <p className="docs-lead">
 *     Some text
 *   </p>
 *
 * becomes `<p className="docs-lead"><p>Some text</p></p>`, and an inline link written across lines
 * can become `<a><p>Installation guide</p></a>`. Both are invalid HTML and the inner paragraphs also
 * pick up the default paragraph class. This plugin hoists any paragraph found inside a phrasing
 * parent into that parent, so authors can keep writing readable, multi-line JSX in MDX.
 */
const PHRASING_PARENTS = new Set([
  'p',
  'a',
  'span',
  'em',
  'strong',
  'code',
  'small',
  'time',
  'label',
  'summary',
  'button',
  'li',
  'dt',
  'dd',
  'td',
  'th',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  // Inline components used inside documentation paragraphs.
  'Link'
]);

const nameOf = node => node.name ?? node.tagName;

const unwrap = (node, parentName) => {
  if (!Array.isArray(node.children)) return;

  node.children = node.children.flatMap(child => {
    // Only the paragraphs MDX generates for Markdown text lack a class; author-written
    // <p className="docs-step-text"> elements keep their own styling.
    const generated = !child.properties?.className;
    if (child.type === 'element' && child.tagName === 'p' && generated && PHRASING_PARENTS.has(parentName)) {
      return child.children ?? [];
    }
    unwrap(child, nameOf(child) ?? parentName);
    return [child];
  });
};

export default function unwrapNestedParagraphs() {
  return tree => {
    for (const child of tree.children ?? []) unwrap(child, nameOf(child));
  };
}
