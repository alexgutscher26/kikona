'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { ClipboardEvent, CSSProperties, KeyboardEvent } from 'react';

import './RichTextEditor.css';

export interface RichTextValue {
  html: string;
  markdown: string;
  text: string;
  empty: boolean;
}

export interface RichTextHistory {
  canUndo: boolean;
  canRedo: boolean;
}

export interface RichTextEditorHandle {
  focus: () => void;
  getHTML: () => string;
  getMarkdown: () => string;
  getText: () => string;
  setHTML: (html: string) => void;
  setMarkdown: (markdown: string) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
  readonly element: HTMLDivElement | null;
}

export interface RichTextEditorProps {
  value?: string;
  defaultValue?: string;
  defaultMarkdown?: string;
  onChange?: (value: RichTextValue) => void;
  onHistoryChange?: (state: RichTextHistory) => void;
  placeholder?: string;
  blockHint?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  'aria-label'?: string;
  variant?: 'framed' | 'plain';
  minHeight?: number;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

interface Marks {
  bold: boolean;
  italic: boolean;
  strike: boolean;
  code: boolean;
}

interface BlockItem {
  id: string;
  label: string;
  hint: string;
  icon: string;
  tag: string;
  keys: string;
}

interface SlashState {
  query: string;
  index: number;
  top: number;
  left: number;
}

const SAFE_TAGS = new Set([
  'P',
  'H1',
  'H2',
  'H3',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'PRE',
  'CODE',
  'STRONG',
  'EM',
  'S',
  'B',
  'I',
  'A',
  'BR',
  'HR'
]);

const ALLOWED_HREF = /^(https?:|mailto:|tel:|#|\/)/i;

const escapeHtml = (value: string) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const cleanHtml = (root: HTMLElement): string => {
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === 3) continue;
    if (node.nodeType !== 1) {
      node.remove();
      continue;
    }
    const element = node as HTMLElement;
    const tag = element.tagName;
    if (tag === 'DIV') {
      const paragraph = element.ownerDocument.createElement('p');
      while (element.firstChild) paragraph.appendChild(element.firstChild);
      element.replaceWith(paragraph);
      cleanHtml(paragraph);
      continue;
    }
    if (!SAFE_TAGS.has(tag)) {
      cleanHtml(element);
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }
    for (const attribute of Array.from(element.attributes)) {
      if (!(tag === 'A' && attribute.name === 'href')) element.removeAttribute(attribute.name);
    }
    if (tag === 'A' && !ALLOWED_HREF.test(element.getAttribute('href') || '')) {
      element.replaceWith(...Array.from(element.childNodes));
      continue;
    }
    cleanHtml(element);
  }
  return root.innerHTML;
};

// eslint-disable-next-line react-refresh/only-export-components
export function markdownToHtml(markdown: string): string {
  const lines = String(markdown ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');

  const inline = (text: string) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/(^|[^\w_])_([^_\n]+)_(?=$|[^\w_])/g, '$1<em>$2</em>')
      .replace(/~~([^~]+)~~/g, '<s>$1</s>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) =>
        ALLOWED_HREF.test(href) ? `<a href="${href}">${label}</a>` : label
      );

  const output: string[] = [];
  let list: 'ul' | 'ol' | null = null;
  let quote = false;
  let code = false;
  let codeLines: string[] = [];
  const closeList = () => {
    if (!list) return;
    output.push(`</${list}>`);
    list = null;
  };
  const closeQuote = () => {
    if (!quote) return;
    output.push('</blockquote>');
    quote = false;
  };

  for (const raw of lines) {
    if (code) {
      if (/^```/.test(raw.trim())) {
        output.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        code = false;
        codeLines = [];
      } else {
        codeLines.push(raw);
      }
      continue;
    }
    if (/^```/.test(raw.trim())) {
      closeList();
      closeQuote();
      code = true;
      continue;
    }
    if (!raw.trim()) {
      closeList();
      closeQuote();
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(raw.trim())) {
      closeList();
      closeQuote();
      output.push('<hr>');
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(raw);
    if (heading) {
      closeList();
      closeQuote();
      const level = Math.min(3, heading[1].length);
      output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(raw);
    if (bullet) {
      closeQuote();
      if (list !== 'ul') {
        closeList();
        output.push('<ul>');
        list = 'ul';
      }
      output.push(`<li>${inline(bullet[1])}</li>`);
      continue;
    }
    const ordered = /^\s*\d+[.)]\s+(.*)$/.exec(raw);
    if (ordered) {
      closeQuote();
      if (list !== 'ol') {
        closeList();
        output.push('<ol>');
        list = 'ol';
      }
      output.push(`<li>${inline(ordered[1])}</li>`);
      continue;
    }
    const quoted = /^>\s?(.*)$/.exec(raw);
    if (quoted) {
      closeList();
      if (!quote) {
        output.push('<blockquote>');
        quote = true;
      }
      output.push(`<p>${inline(quoted[1])}</p>`);
      continue;
    }
    closeList();
    closeQuote();
    output.push(`<p>${inline(raw)}</p>`);
  }

  if (code) output.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  closeList();
  closeQuote();
  return output.join('') || '<p><br></p>';
}

const inlineMarkdown = (node: Node): string => {
  if (node.nodeType === 3) return (node.nodeValue ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
  if (node.nodeType !== 1) return '';
  const element = node as HTMLElement;
  const tag = element.tagName.toLowerCase();
  const inner = Array.from(element.childNodes).map(inlineMarkdown).join('');
  if (!inner.trim()) return inner;
  if (tag === 'strong' || tag === 'b') return `**${inner}**`;
  if (tag === 'em' || tag === 'i') return `*${inner}*`;
  if (tag === 's' || tag === 'del' || tag === 'strike') return `~~${inner}~~`;
  if (tag === 'code') return `\`${inner}\``;
  if (tag === 'a') return `[${inner}](${element.getAttribute('href') || ''})`;
  if (tag === 'br') return '\n';
  return inner;
};

const blockMarkdown = (node: Node): string => {
  if (node.nodeType === 3) return (node.nodeValue ?? '').trim();
  if (node.nodeType !== 1) return '';
  const element = node as HTMLElement;
  const tag = element.tagName.toLowerCase();
  const inline = () =>
    inlineMarkdown(element)
      .replace(/[ \t]+$/gm, '')
      .trim();
  if (tag === 'h1') return `# ${inline()}`;
  if (tag === 'h2') return `## ${inline()}`;
  if (tag === 'h3') return `### ${inline()}`;
  if (tag === 'ul' || tag === 'ol') {
    return Array.from(element.children)
      .filter(child => child.tagName === 'LI')
      .map((item, index) => `${tag === 'ol' ? `${index + 1}.` : '-'} ${inlineMarkdown(item).trim()}`)
      .join('\n');
  }
  if (tag === 'blockquote') {
    return Array.from(element.childNodes)
      .map(blockMarkdown)
      .filter(Boolean)
      .join('\n\n')
      .split('\n\n')
      .filter(Boolean)
      .map(line => `> ${line}`)
      .join('\n\n');
  }
  if (tag === 'pre') return `\`\`\`\n${(element.textContent ?? '').replace(/\n$/, '')}\n\`\`\``;
  if (tag === 'hr') return '---';
  if (tag === 'br') return '';
  return inline();
};

// eslint-disable-next-line react-refresh/only-export-components
export function htmlToMarkdown(input: string | HTMLElement): string {
  if (!input) return '';
  let root: HTMLElement;
  if (typeof input === 'string') {
    if (typeof DOMParser === 'undefined') return input;
    root = new DOMParser().parseFromString(input, 'text/html').body;
  } else {
    root = input;
  }
  return Array.from(root.childNodes)
    .map(blockMarkdown)
    .filter(Boolean)
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const BLOCKS: BlockItem[] = [
  { id: 'p', label: 'Text', hint: 'Plain paragraph', icon: '¶', tag: 'p', keys: 'text paragraph plain body' },
  { id: 'h1', label: 'Heading 1', hint: 'Large section title', icon: 'H1', tag: 'h1', keys: 'heading title h1' },
  { id: 'h2', label: 'Heading 2', hint: 'Medium section title', icon: 'H2', tag: 'h2', keys: 'heading subtitle h2' },
  { id: 'h3', label: 'Heading 3', hint: 'Small section title', icon: 'H3', tag: 'h3', keys: 'heading h3' },
  { id: 'ul', label: 'Bulleted list', hint: 'Unordered list', icon: '•', tag: 'ul', keys: 'bullet list unordered' },
  { id: 'ol', label: 'Numbered list', hint: 'Ordered list', icon: '1.', tag: 'ol', keys: 'number list ordered' },
  {
    id: 'quote',
    label: 'Quote',
    hint: 'Call out a sentence',
    icon: '❝',
    tag: 'blockquote',
    keys: 'quote blockquote citation'
  },
  {
    id: 'code',
    label: 'Code block',
    hint: 'Monospaced block',
    icon: '</>',
    tag: 'pre',
    keys: 'code block pre snippet'
  },
  { id: 'hr', label: 'Divider', hint: 'Horizontal rule', icon: '—', tag: 'hr', keys: 'divider rule separator line' }
];

const SHORTCUTS: Record<string, string> = {
  '#': 'h1',
  '##': 'h2',
  '###': 'h3',
  '-': 'ul',
  '*': 'ul',
  '1.': 'ol',
  '>': 'blockquote',
  '```': 'pre'
};

const selectionElement = (editor: HTMLElement | null): HTMLElement | null => {
  const selection = window.getSelection();
  if (!selection || !selection.rangeCount || !editor) return null;
  const node = selection.anchorNode;
  if (!node || !editor.contains(node)) return null;
  if (node.nodeType === 3) return node.parentElement;
  return node as HTMLElement;
};

const blockOf = (element: HTMLElement | null): HTMLElement | null => {
  if (!element?.closest) return null;
  const editor = element.closest<HTMLElement>('.rte__editor');
  if (!editor) return null;
  return element.closest<HTMLElement>('p,h1,h2,h3,ul,ol,blockquote,pre,div') || editor;
};

const placeCaret = (element: Element | null, atEnd = true) => {
  if (!element) return;
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(!atEnd);
  selection.removeAllRanges();
  selection.addRange(range);
};

const convertBlock = (block: HTMLElement, tag: string, text: string) => {
  let next: HTMLElement;
  let target: HTMLElement;
  if (tag === 'ul' || tag === 'ol') {
    next = document.createElement(tag);
    target = document.createElement('li');
    target.textContent = text;
    next.appendChild(target);
  } else {
    next = document.createElement(tag);
    target = next;
    target.textContent = text;
  }
  block.replaceWith(next);
  if (!text) target.appendChild(document.createElement('br'));
  placeCaret(target, false);
  return target;
};

const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(function RichTextEditor(
  {
    value,
    defaultValue,
    defaultMarkdown,
    onChange,
    onHistoryChange,
    placeholder = 'Start writing',
    blockHint = 'Type / for blocks',
    readOnly = false,
    autoFocus = false,
    'aria-label': ariaLabel = 'Editor',
    variant = 'framed',
    minHeight = 220,
    theme = 'dark',
    className = '',
    style
  },
  ref
) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const linkOpenRef = useRef(false);
  const linkInputRef = useRef<HTMLInputElement | null>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const historyRef = useRef<{ stack: string[]; index: number; lastPush: number }>({
    stack: [],
    index: -1,
    lastPush: 0
  });

  const [initialHtml] = useState<string>(() => {
    if (typeof value === 'string') return value;
    if (typeof defaultValue === 'string') return defaultValue;
    if (defaultMarkdown) return markdownToHtml(defaultMarkdown);
    return '<p><br></p>';
  });

  const [empty, setEmpty] = useState<boolean>(() => !htmlToMarkdown(initialHtml));
  const [focused, setFocused] = useState(false);
  const [toolbar, setToolbar] = useState<{ top: number; left: number; marks: Marks } | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const reactId = useId();
  const menuId = `${reactId}-blocks`;

  const slashResults = slash
    ? BLOCKS.filter(block =>
        `${block.label} ${block.keys} ${block.hint}`.toLowerCase().includes(slash.query.trim().toLowerCase())
      )
    : [];

  const notifyHistory = () => {
    const state = historyRef.current;
    onHistoryChange?.({
      canUndo: state.index > 0,
      canRedo: state.index >= 0 && state.index < state.stack.length - 1
    });
  };

  const emitValue = (next: RichTextValue | null) => {
    if (!next) return;
    lastEmittedRef.current = next.html;
    setEmpty(next.empty);
    onChange?.(next);
  };

  const snapshot = (): RichTextValue | null => {
    const editor = editorRef.current;
    if (!editor) return null;
    const html = cleanHtml(editor.cloneNode(true) as HTMLElement);
    const text = editor.innerText
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .trim();
    return { html, markdown: htmlToMarkdown(html), text, empty: !text };
  };

  const pushHistory = (html: string) => {
    const state = historyRef.current;
    const now = Date.now();
    if (!state.stack.length) {
      state.stack = [html];
      state.index = 0;
      state.lastPush = now;
      notifyHistory();
      return;
    }
    if (state.stack[state.index] === html) return;
    const merge = now - state.lastPush < 700 && state.index === state.stack.length - 1;
    if (merge) {
      state.stack[state.index] = html;
    } else {
      state.stack = state.stack
        .slice(0, state.index + 1)
        .concat(html)
        .slice(-120);
      state.index = state.stack.length - 1;
    }
    state.lastPush = now;
    notifyHistory();
  };

  const restore = (index: number) => {
    const state = historyRef.current;
    const editor = editorRef.current;
    if (!editor || index < 0 || index >= state.stack.length) return;
    state.index = index;
    editor.innerHTML = state.stack[index] || '<p><br></p>';
    placeCaret(editor, false);
    notifyHistory();
    emitValue(snapshot());
    setAnnouncement(index < state.stack.length - 1 ? 'Redone' : 'Undone');
  };

  const setContent = (html: string, keepFocus = true) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.innerHTML = html || '<p><br></p>';
    editor.innerHTML = cleanHtml(editor.cloneNode(true) as HTMLElement);
    historyRef.current.lastPush = 0;
    pushHistory(editor.innerHTML);
    emitValue(snapshot());
    if (keepFocus) {
      editor.focus();
      placeCaret(editor, false);
    }
  };

  const readMarks = (): Marks => {
    const editor = editorRef.current;
    const anchor = selectionElement(editor);
    const state = (command: string) => {
      try {
        return document.queryCommandState(command);
      } catch {
        return false;
      }
    };
    return {
      bold: state('bold'),
      italic: state('italic'),
      strike: state('strikeThrough'),
      code: Boolean(anchor?.closest?.('code'))
    };
  };

  const exec = (command: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (savedRangeRef.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
    try {
      document.execCommand(command, false);
    } catch {
      /* the command is unavailable in this browser */
    }
    setToolbar(current => (current ? { ...current, marks: readMarks() } : current));
    pushHistory(cleanHtml(editor.cloneNode(true) as HTMLElement));
    emitValue(snapshot());
    setAnnouncement('Formatted');
  };

  const toggleCode = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const holder = range.commonAncestorContainer;
    const element = holder.nodeType === 3 ? holder.parentElement : (holder as HTMLElement);
    const code = element?.closest<HTMLElement>('code');
    if (code) {
      code.replaceWith(...Array.from(code.childNodes));
    } else if (!range.collapsed) {
      const wrapper = document.createElement('code');
      wrapper.appendChild(range.extractContents());
      range.insertNode(wrapper);
      const nextRange = document.createRange();
      nextRange.selectNodeContents(wrapper);
      selection.removeAllRanges();
      selection.addRange(nextRange);
      savedRangeRef.current = nextRange.cloneRange();
    }
    pushHistory(cleanHtml(editor.cloneNode(true) as HTMLElement));
    emitValue(snapshot());
    setToolbar(current => (current ? { ...current, marks: readMarks() } : current));
    setAnnouncement('Inline code toggled');
  };

  const openLink = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !selection.rangeCount || selection.isCollapsed) return;
    savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    const anchor = selectionElement(editor)?.closest<HTMLAnchorElement>('a');
    setLinkValue(anchor?.getAttribute('href') || '');
    linkOpenRef.current = true;
    setLinkOpen(true);
    requestAnimationFrame(() => linkInputRef.current?.focus());
  };

  const applyLink = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const href = linkValue.trim();
    linkOpenRef.current = false;
    setLinkOpen(false);
    editor.focus();
    const selection = window.getSelection();
    if (savedRangeRef.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
    try {
      if (!href) document.execCommand('unlink');
      else document.execCommand('createLink', false, ALLOWED_HREF.test(href) ? href : `https://${href}`);
    } catch {
      /* createLink is best effort */
    }
    pushHistory(cleanHtml(editor.cloneNode(true) as HTMLElement));
    emitValue(snapshot());
    setAnnouncement(href ? 'Link added' : 'Link removed');
  };

  const chooseBlock = (item: BlockItem) => {
    const editor = editorRef.current;
    const block = blockOf(selectionElement(editor));
    setSlash(null);
    if (!editor || !block || block === editor) return;
    const remaining = block.textContent.replace(/^\s*\/[a-z0-9 ]*/i, '');
    if (item.tag === 'hr') {
      const rule = document.createElement('hr');
      block.replaceWith(rule);
      const paragraph = document.createElement('p');
      paragraph.appendChild(document.createElement('br'));
      rule.after(paragraph);
      placeCaret(paragraph, false);
    } else {
      convertBlock(block, item.tag, remaining);
    }
    pushHistory(cleanHtml(editor.cloneNode(true) as HTMLElement));
    emitValue(snapshot());
    setAnnouncement(`${item.label} applied`);
  };

  const applyShortcut = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || !selection.rangeCount || !selection.isCollapsed) return false;
    const node = selection.anchorNode;
    if (!node || node.nodeType !== 3 || !editor.contains(node)) return false;
    const before = (node.nodeValue ?? '').slice(0, selection.anchorOffset).replace(/\u00a0/g, ' ');
    const match = /^(#{1,3}|[-*]|1\.|>|```) $/.exec(before);
    if (!match) return false;
    const block = blockOf(node.parentElement);
    if (!block || block === editor || block.firstChild !== node) return false;
    convertBlock(block, SHORTCUTS[match[1]], block.textContent.slice(match[0].length));
    return true;
  };

  const detectSlash = () => {
    const editor = editorRef.current;
    const root = rootRef.current;
    if (!editor || !root || readOnly) {
      setSlash(null);
      return;
    }
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount || !selection.isCollapsed) {
      setSlash(null);
      return;
    }
    const node = selection.anchorNode;
    if (!node || !editor.contains(node)) {
      setSlash(null);
      return;
    }
    const block = blockOf(node.nodeType === 3 ? node.parentElement : (node as HTMLElement));
    if (!block || block === editor) {
      setSlash(null);
      return;
    }
    const text = block.textContent;
    if (!/^\/[a-z0-9 ]*$/i.test(text)) {
      setSlash(null);
      return;
    }
    const rect = block.getBoundingClientRect();
    const host = root.getBoundingClientRect();
    setSlash(current => ({
      query: text.slice(1),
      index: current && current.query === text.slice(1) ? current.index : 0,
      top: rect.bottom - host.top + 6,
      left: Math.max(4, Math.min(rect.left - host.left, host.width - 236))
    }));
  };

  const handleInput = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const changed = applyShortcut();
    const next = snapshot();
    if (next) pushHistory(next.html);
    emitValue(next);
    if (changed) setSlash(null);
    else detectSlash();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (slash && slashResults.length) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        setSlash(current =>
          current
            ? { ...current, index: (current.index + direction + slashResults.length) % slashResults.length }
            : current
        );
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        chooseBlock(slashResults[slash.index] ?? slashResults[0]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setSlash(null);
        return;
      }
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openLink();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    event.preventDefault();
    try {
      document.execCommand('insertText', false, event.clipboardData?.getData('text/plain') ?? '');
    } catch {
      /* insertion falls back to a plain drop */
    }
  };

  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const seed = document.createElement('div');
    seed.innerHTML = initialHtml;
    editor.innerHTML = cleanHtml(seed);
    historyRef.current = { stack: [editor.innerHTML], index: 0, lastPush: 0 };
    notifyHistory();
    emitValue(snapshot());
    if (autoFocus) {
      editor.focus();
      placeCaret(editor, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || typeof value !== 'string') return;
    if (value === lastEmittedRef.current) return;
    if (cleanHtml(editor.cloneNode(true) as HTMLElement) === value) return;
    editor.innerHTML = value || '<p><br></p>';
    editor.innerHTML = cleanHtml(editor.cloneNode(true) as HTMLElement);
    historyRef.current.lastPush = 0;
    pushHistory(editor.innerHTML);
    emitValue(snapshot());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    const onSelectionChange = () => {
      if (linkOpenRef.current) return;
      const editor = editorRef.current;
      const root = rootRef.current;
      const selection = window.getSelection();
      const inside = selection && selection.rangeCount > 0 && editor?.contains(selection.anchorNode);
      if (!editor || !root || readOnly || !inside || !selection || selection.isCollapsed) {
        setToolbar(null);
        savedRangeRef.current = null;
        return;
      }
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const host = root.getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      savedRangeRef.current = range.cloneRange();
      const width = 216;
      const left = Math.min(
        Math.max(rect.left - host.left + rect.width / 2 - width / 2, 4),
        Math.max(4, host.width - width - 4)
      );
      const above = rect.top - host.top > 58;
      setToolbar({
        top: above ? rect.top - host.top - 46 : rect.bottom - host.top + 8,
        left,
        marks: readMarks()
      });
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [readOnly]);

  useImperativeHandle(ref, () => ({
    focus: () => editorRef.current?.focus(),
    getHTML: () => (editorRef.current ? cleanHtml(editorRef.current.cloneNode(true) as HTMLElement) : ''),
    getMarkdown: () =>
      editorRef.current ? htmlToMarkdown(cleanHtml(editorRef.current.cloneNode(true) as HTMLElement)) : '',
    getText: () => editorRef.current?.innerText.replace(/\u00a0/g, ' ').trim() ?? '',
    setHTML: html => setContent(html),
    setMarkdown: markdown => setContent(markdownToHtml(markdown)),
    clear: () => setContent('<p><br></p>'),
    undo: () => restore(historyRef.current.index - 1),
    redo: () => restore(historyRef.current.index + 1),
    get element() {
      return editorRef.current;
    }
  }));

  const closeLink = () => {
    linkOpenRef.current = false;
    setLinkOpen(false);
    editorRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`rte ${className}`.trim()}
      data-theme={theme}
      data-variant={variant}
      data-readonly={readOnly ? '' : undefined}
      style={style}
    >
      {toolbar && !readOnly ? (
        <div
          className="rte__toolbar"
          role="toolbar"
          aria-label="Text formatting"
          style={{ top: `${toolbar.top}px`, left: `${toolbar.left}px` }}
        >
          {linkOpen ? (
            <div className="rte__link" onMouseDown={event => event.stopPropagation()}>
              <input
                ref={linkInputRef}
                className="rte__link-input"
                value={linkValue}
                placeholder="Paste a link"
                aria-label="Link URL"
                onChange={event => setLinkValue(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyLink();
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    closeLink();
                  }
                }}
              />
              <button
                type="button"
                className="rte__link-apply"
                onMouseDown={event => event.preventDefault()}
                onClick={applyLink}
              >
                Apply
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="rte__tool"
                data-active={toolbar.marks.bold ? '' : undefined}
                aria-label="Bold"
                aria-pressed={toolbar.marks.bold}
                title="Bold (Ctrl+B)"
                onMouseDown={event => event.preventDefault()}
                onClick={() => exec('bold')}
              >
                <strong>B</strong>
              </button>
              <button
                type="button"
                className="rte__tool"
                data-active={toolbar.marks.italic ? '' : undefined}
                aria-label="Italic"
                aria-pressed={toolbar.marks.italic}
                title="Italic (Ctrl+I)"
                onMouseDown={event => event.preventDefault()}
                onClick={() => exec('italic')}
              >
                <em>I</em>
              </button>
              <button
                type="button"
                className="rte__tool"
                data-active={toolbar.marks.strike ? '' : undefined}
                aria-label="Strikethrough"
                aria-pressed={toolbar.marks.strike}
                title="Strikethrough"
                onMouseDown={event => event.preventDefault()}
                onClick={() => exec('strikeThrough')}
              >
                <s>S</s>
              </button>
              <button
                type="button"
                className="rte__tool"
                data-active={toolbar.marks.code ? '' : undefined}
                aria-label="Inline code"
                aria-pressed={toolbar.marks.code}
                title="Inline code"
                onMouseDown={event => event.preventDefault()}
                onClick={toggleCode}
              >
                <span className="rte__tool-code">{'</>'}</span>
              </button>
              <span className="rte__divider" aria-hidden="true" />
              <button
                type="button"
                className="rte__tool"
                data-active={linkOpen ? '' : undefined}
                aria-label="Link"
                title="Link (Ctrl+K)"
                onMouseDown={event => event.preventDefault()}
                onClick={openLink}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M10 13a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11 6.3" />
                  <path d="M14 11a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7L13 17.7" />
                </svg>
              </button>
            </>
          )}
        </div>
      ) : null}

      <div
        ref={editorRef}
        className="rte__editor"
        contentEditable={!readOnly}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        aria-readonly={readOnly || undefined}
        aria-controls={slash && slashResults.length ? menuId : undefined}
        aria-activedescendant={slash && slashResults.length ? `${menuId}-${slash.index}` : undefined}
        data-empty={empty ? '' : undefined}
        data-placeholder={placeholder}
        style={{ minHeight }}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setSlash(null);
        }}
        onDrop={event => {
          if (!readOnly) return;
          event.preventDefault();
        }}
      />

      {slash && slashResults.length ? (
        <div
          id={menuId}
          className="rte__menu"
          role="listbox"
          aria-label="Blocks"
          style={{ top: `${slash.top}px`, left: `${slash.left}px` }}
        >
          <p className="rte__menu-head">
            Blocks <span>↑↓ · Enter</span>
          </p>
          {slashResults.map((item, index) => (
            <button
              key={item.id}
              id={`${menuId}-${index}`}
              type="button"
              role="option"
              aria-selected={index === slash.index}
              className="rte__menu-option"
              data-active={index === slash.index ? '' : undefined}
              onMouseDown={event => event.preventDefault()}
              onMouseEnter={() => setSlash(current => (current ? { ...current, index } : current))}
              onClick={() => chooseBlock(item)}
            >
              <span className="rte__menu-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="rte__menu-text">
                <span className="rte__menu-label">{item.label}</span>
                <span className="rte__menu-hint">{item.hint}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {empty && focused && !readOnly ? (
        <span className="rte__hint" aria-hidden="true">
          {blockHint}
        </span>
      ) : null}

      <span className="rte__sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
});

export { RichTextEditor };
export default RichTextEditor;
