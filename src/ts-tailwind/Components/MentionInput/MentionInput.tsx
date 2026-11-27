'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type SyntheticEvent
} from 'react';

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--mk-field': 'rgba(255, 255, 255, 0.04)',
    '--mk-border': 'rgba(255, 255, 255, 0.11)',
    '--mk-ink': '#f4f4f5',
    '--mk-muted': 'rgba(244, 244, 245, 0.55)',
    '--mk-placeholder': 'rgba(244, 244, 245, 0.32)',
    '--mk-accent': '#a78bfa',
    '--mk-accent-soft': 'color-mix(in srgb, var(--mk-accent) 20%, transparent)',
    '--mk-accent-ink': 'color-mix(in srgb, var(--mk-accent) 68%, white)',
    '--mk-channel': '#38bdf8',
    '--mk-channel-soft': 'color-mix(in srgb, var(--mk-channel) 17%, transparent)',
    '--mk-channel-ink': 'color-mix(in srgb, var(--mk-channel) 66%, white)',
    '--mk-hover': 'rgba(255, 255, 255, 0.06)',
    '--mk-panel': 'rgba(26, 25, 31, 0.96)',
    '--mk-panel-border': 'rgba(255, 255, 255, 0.12)',
    '--mk-panel-shadow': '0 24px 52px -22px rgba(0, 0, 0, 0.85), 0 8px 20px -12px rgba(0, 0, 0, 0.6)'
  },
  light: {
    '--mk-field': 'rgba(255, 255, 255, 0.8)',
    '--mk-border': 'rgba(24, 24, 27, 0.12)',
    '--mk-ink': '#27272a',
    '--mk-muted': 'rgba(39, 39, 42, 0.56)',
    '--mk-placeholder': 'rgba(39, 39, 42, 0.36)',
    '--mk-accent': '#7c3aed',
    '--mk-accent-soft': 'color-mix(in srgb, var(--mk-accent) 14%, transparent)',
    '--mk-accent-ink': 'color-mix(in srgb, var(--mk-accent) 82%, black)',
    '--mk-channel': '#0284c7',
    '--mk-channel-soft': 'color-mix(in srgb, var(--mk-channel) 12%, transparent)',
    '--mk-channel-ink': 'color-mix(in srgb, var(--mk-channel) 84%, black)',
    '--mk-hover': 'rgba(24, 24, 27, 0.05)',
    '--mk-panel': 'rgba(255, 255, 255, 0.97)',
    '--mk-panel-border': 'rgba(24, 24, 27, 0.1)',
    '--mk-panel-shadow': '0 26px 52px -24px rgba(24, 24, 27, 0.35), 0 8px 20px -12px rgba(24, 24, 27, 0.2)'
  }
};

const ROOT_CLASS =
  'relative block w-full max-w-full font-[inherit] text-[color:var(--mk-ink)] [-webkit-tap-highlight-color:transparent] data-[disabled]:opacity-[.55]';
const FIELD_CLASS =
  'relative block w-full box-border rounded-2xl border border-[color:var(--mk-border)] bg-[var(--mk-field)] transition-[border-color,box-shadow,background-color] duration-150 focus-within:border-[color:var(--mk-accent)] focus-within:ring-2 focus-within:ring-[color:var(--mk-accent-soft)]';
const TEXT_CLASS =
  'px-4 py-[14px] font-[inherit] text-sm leading-[1.65] tracking-normal whitespace-pre-wrap break-words';
const MIRROR_CLASS = `pointer-events-none absolute inset-0 z-0 box-border overflow-hidden text-[color:var(--mk-ink)] ${TEXT_CLASS}`;
const CARET_MIRROR_CLASS = `invisible pointer-events-none absolute inset-0 -z-10 box-border overflow-hidden text-[color:var(--mk-ink)] ${TEXT_CLASS}`;
const INPUT_CLASS = `relative z-[1] m-0 block w-full box-border resize-none overflow-y-hidden rounded-2xl border-0 bg-transparent text-transparent outline-none caret-[color:var(--mk-ink)] [-webkit-text-fill-color:transparent] placeholder:text-[color:var(--mk-placeholder)] disabled:cursor-not-allowed ${TEXT_CLASS}`;
const TOKEN_CLASS =
  'rounded-[4px] bg-[var(--mk-accent-soft)] text-[color:var(--mk-accent-ink)] [box-decoration-break:clone] data-[kind=channel]:bg-[var(--mk-channel-soft)] data-[kind=channel]:text-[color:var(--mk-channel-ink)]';
const PANEL_CLASS =
  'absolute z-50 max-h-[min(320px,50vh)] overflow-hidden rounded-[14px] border border-[color:var(--mk-panel-border)] bg-[var(--mk-panel)] p-1.5 shadow-[var(--mk-panel-shadow)] backdrop-blur-xl origin-[20px_0] data-[placement=top]:origin-[20px_100%]';
const HEAD_CLASS =
  'flex items-center justify-between gap-2.5 px-2 pt-1 pb-[7px] text-[10px] font-semibold uppercase tracking-[.12em] text-[color:var(--mk-muted)]';
const HINT_CLASS = 'font-medium normal-case tracking-normal opacity-75';
const LIST_CLASS = 'm-0 flex max-h-[min(260px,44vh)] list-none flex-col gap-px overflow-y-auto p-0 pb-0.5';
const OPTION_CLASS =
  'flex cursor-pointer items-center gap-2.5 rounded-[9px] px-2 py-[7px] text-[color:var(--mk-ink)] transition-colors data-[active]:bg-[var(--mk-hover)]';
const AVATAR_CLASS =
  'grid h-[30px] w-[30px] flex-none place-items-center overflow-hidden rounded-full text-[10.5px] font-bold tracking-[.02em] text-white';
const CHANNEL_CLASS =
  'grid h-[30px] w-[30px] flex-none place-items-center rounded-[9px] bg-[var(--mk-channel-soft)] text-[15px] font-semibold text-[color:var(--mk-channel-ink)]';
const OPTION_TEXT_CLASS = 'flex min-w-0 flex-col gap-px';
const OPTION_NAME_CLASS = 'overflow-hidden text-[13px] font-semibold leading-[1.3] text-ellipsis whitespace-nowrap';
const OPTION_META_CLASS =
  'overflow-hidden text-[11px] leading-[1.35] text-ellipsis whitespace-nowrap text-[color:var(--mk-muted)]';
const SR_CLASS = 'absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type MentionKind = 'person' | 'channel';

export interface MentionPerson {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
}

export interface MentionChannel {
  id: string;
  name: string;
  description?: string;
  members?: number;
}

export interface Mention {
  kind: MentionKind;
  id: string;
  label: string;
  start: number;
  end: number;
}

export interface MentionValue {
  text: string;
  mentions: Mention[];
}

export interface MentionInputHandle {
  focus: () => void;
  insert: (text: string) => void;
  openSuggestions: (kind: MentionKind) => void;
  clear: () => void;
  readonly textarea: HTMLTextAreaElement | null;
}

export interface MentionInputProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange' | 'onSubmit' | 'value'> {
  value?: MentionValue;
  defaultValue?: MentionValue;
  onChange?: (value: MentionValue) => void;
  people?: MentionPerson[];
  channels?: MentionChannel[];
  onMentionAdd?: (mention: Mention) => void;
  onSubmit?: (value: MentionValue) => void;
  submitOnEnter?: boolean;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  placement?: 'auto' | 'top' | 'bottom';
  maxSuggestions?: number;
  disabled?: boolean;
  name?: string;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  theme?: 'dark' | 'light';
  className?: string;
}

interface SuggestionState {
  kind: MentionKind;
  start: number;
  query: string;
}

interface CaretSpot {
  left: number;
  top: number;
  lineHeight: number;
  width: number;
  height: number;
}

const tokenFor = (kind: MentionKind, label: string) => `${kind === 'person' ? '@' : '#'}${label}`;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function mentionText(kind: MentionKind, label: string) {
  return tokenFor(kind, label);
}

export function serializeMentions(value: MentionValue, format?: (mention: Mention) => string) {
  const text = typeof value?.text === 'string' ? value.text : '';
  const mentions = Array.isArray(value?.mentions) ? [...value.mentions].sort((a, b) => a.start - b.start) : [];
  const token = format || (mention => (mention.kind === 'person' ? `<@${mention.id}>` : `<#${mention.id}>`));
  let output = '';
  let cursor = 0;
  for (const mention of mentions) {
    if (mention.start < cursor || mention.end > text.length) continue;
    output += text.slice(cursor, mention.start) + token(mention);
    cursor = mention.end;
  }
  return output + text.slice(cursor);
}

const normalizeValue = (value?: MentionValue | null): MentionValue => {
  const text = typeof value?.text === 'string' ? value.text : '';
  const mentions = (Array.isArray(value?.mentions) ? value.mentions : [])
    .filter(
      mention =>
        mention &&
        (mention.kind === 'person' || mention.kind === 'channel') &&
        mention.id !== undefined &&
        mention.label !== undefined &&
        Number.isFinite(mention.start) &&
        Number.isFinite(mention.end)
    )
    .map(mention => ({
      kind: mention.kind,
      id: String(mention.id),
      label: String(mention.label),
      start: Math.max(0, Math.floor(mention.start)),
      end: Math.max(0, Math.floor(mention.end))
    }))
    .filter(
      mention =>
        mention.end > mention.start && text.slice(mention.start, mention.end) === tokenFor(mention.kind, mention.label)
    )
    .sort((a, b) => a.start - b.start);
  return { text, mentions };
};

const reconcileMentions = (oldText: string, mentions: Mention[], nextText: string): Mention[] => {
  if (oldText === nextText) return mentions;
  let prefix = 0;
  while (prefix < oldText.length && prefix < nextText.length && oldText[prefix] === nextText[prefix]) prefix += 1;
  let suffix = 0;
  while (
    suffix < oldText.length - prefix &&
    suffix < nextText.length - prefix &&
    oldText[oldText.length - 1 - suffix] === nextText[nextText.length - 1 - suffix]
  ) {
    suffix += 1;
  }
  const cutEnd = oldText.length - suffix;
  const delta = nextText.length - oldText.length;
  return mentions.flatMap(mention => {
    let start: number;
    let end: number;
    if (mention.end <= prefix) {
      start = mention.start;
      end = mention.end;
    } else if (mention.start >= cutEnd) {
      start = mention.start + delta;
      end = mention.end + delta;
    } else {
      return [];
    }
    if (nextText.slice(start, end) !== tokenFor(mention.kind, mention.label)) return [];
    return [{ ...mention, start, end }];
  });
};

const rankSuggestions = <T extends MentionPerson | MentionChannel>(
  items: T[],
  query: string,
  kind: MentionKind,
  limit: number
): T[] => {
  const needle = String(query || '')
    .trim()
    .toLowerCase();
  return (Array.isArray(items) ? items : [])
    .map(item => {
      const name = String(item?.name || '').toLowerCase();
      let score = 0;
      if (needle) {
        const extra = kind === 'person' ? (item as MentionPerson).role : (item as MentionChannel).description;
        if (name.startsWith(needle)) score = 0;
        else if (name.split(/\s+/).some(part => part.startsWith(needle))) score = 1;
        else if (name.includes(needle)) score = 2;
        else if (
          String(extra || '')
            .toLowerCase()
            .includes(needle)
        )
          score = 3;
        else score = -1;
      }
      return { item, score };
    })
    .filter(entry => entry.score >= 0 && entry.item)
    .sort((a, b) => a.score - b.score || String(a.item.name).localeCompare(String(b.item.name)))
    .slice(0, Math.max(1, Number(limit) || 6))
    .map(entry => entry.item);
};

const initials = (name: string) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase() || '?';

const gradientFor = (name: string) => {
  let hash = 0;
  for (let index = 0; index < String(name).length; index += 1) {
    hash = (hash * 31 + String(name).charCodeAt(index)) % 360;
  }
  return `linear-gradient(135deg, hsl(${hash} 62% 52%), hsl(${(hash + 48) % 360} 64% 42%))`;
};

const MentionInput = forwardRef<MentionInputHandle, MentionInputProps>(function MentionInput(
  {
    value,
    defaultValue,
    onChange = () => {},
    people = [],
    channels = [],
    onMentionAdd = () => {},
    onSubmit = () => {},
    submitOnEnter = false,
    placeholder = '',
    minRows = 1,
    maxRows = 8,
    placement = 'auto',
    maxSuggestions = 6,
    disabled = false,
    name,
    id,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    theme = 'dark',
    className = '',
    ...rest
  },
  ref
) {
  const controlled = value !== undefined;
  const [internal, setInternal] = useState<MentionValue>(() => normalizeValue(defaultValue));
  const current = normalizeValue(controlled ? value : internal);

  const reactId = useId();
  const listId = `${reactId}-listbox`;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const skipInputRef = useRef<string | null>(null);
  const dismissedRef = useRef<string | null>(null);
  const composingRef = useRef(false);
  const lastWidthRef = useRef(-1);
  const lastCaretRef = useRef<number | null>(null);

  const [suggestions, setSuggestions] = useState<SuggestionState | null>(null);
  const [active, setActive] = useState(0);
  const [caretIndex, setCaretIndex] = useState(0);
  const [caretSpot, setCaretSpot] = useState<CaretSpot | null>(null);
  const [panelPlacement, setPanelPlacement] = useState<'top' | 'bottom'>('bottom');

  const peopleList = useMemo(() => (Array.isArray(people) ? people : []), [people]);
  const channelList = useMemo(() => (Array.isArray(channels) ? channels : []), [channels]);
  const results = useMemo(
    () =>
      suggestions
        ? rankSuggestions(
            suggestions.kind === 'person' ? peopleList : channelList,
            suggestions.query,
            suggestions.kind,
            maxSuggestions
          )
        : [],
    [suggestions, peopleList, channelList, maxSuggestions]
  );

  const commit = (next: MentionValue) => {
    const clean = normalizeValue(next);
    if (!controlled) setInternal(clean);
    onChange(clean);
  };

  useEffect(() => {
    if (active >= results.length) setActive(0);
  }, [active, results.length]);

  const syncSuggestions = (text: string, caret: number, mentions: Mention[]) => {
    if (disabled) {
      setSuggestions(null);
      return;
    }
    const insideMention = mentions.some(mention => caret > mention.start && caret <= mention.end);
    if (insideMention) {
      setSuggestions(null);
      return;
    }
    const before = text.slice(0, caret);
    const person = before.match(/(?:^|[\s([{"'“‘])@([^\s@#]*)$/);
    const channel = person ? null : before.match(/(?:^|[\s([{"'“‘])#([^\s@#]*)$/);
    const kind: MentionKind | null = person ? 'person' : channel ? 'channel' : null;
    if (!kind) {
      setSuggestions(null);
      return;
    }
    if ((kind === 'person' ? peopleList.length : channelList.length) === 0) {
      setSuggestions(null);
      return;
    }
    const query = person ? person[1] : channel![1];
    const start = caret - query.length - 1;
    if (dismissedRef.current === `${kind}:${start}:${query}`) {
      setSuggestions(null);
      return;
    }
    setSuggestions(previous =>
      previous && previous.kind === kind && previous.start === start && previous.query === query
        ? previous
        : { kind, start, query }
    );
    setActive(0);
  };

  const handleInput = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const text = event.target.value;
    if (skipInputRef.current === text) {
      skipInputRef.current = null;
      return;
    }
    const mentions = reconcileMentions(current.text, current.mentions, text);
    const caret = event.target.selectionStart ?? text.length;
    dismissedRef.current = null;
    commit({ text, mentions });
    lastCaretRef.current = caret;
    setCaretIndex(caret);
    syncSuggestions(text, caret, mentions);
  };

  const handleSelect = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    const textarea = event.currentTarget;
    const caret = textarea.selectionStart ?? textarea.value.length;
    lastCaretRef.current = caret;
    setCaretIndex(caret);
    syncSuggestions(textarea.value, caret, current.mentions);
  };

  const insertText = (text: string) => {
    const textarea = textareaRef.current;
    if (!textarea || disabled) return;
    const base = textarea.value;
    const start = textarea.selectionStart ?? base.length;
    const end = textarea.selectionEnd ?? start;
    const nextText = base.slice(0, start) + text + base.slice(end);
    const mentions = reconcileMentions(base, current.mentions, nextText);
    const nextCaret = start + text.length;

    skipInputRef.current = nextText;
    textarea.focus();
    textarea.setSelectionRange(start, end);
    let inserted = false;
    try {
      inserted = document.execCommand('insertText', false, text);
    } catch {
      inserted = false;
    }
    if (!inserted) textarea.setRangeText(text, start, end, 'end');
    textarea.setSelectionRange(nextCaret, nextCaret);
    setCaretIndex(nextCaret);
    commit({ text: nextText, mentions });
    syncSuggestions(nextText, nextCaret, mentions);
  };

  const choose = (item: MentionPerson | MentionChannel) => {
    const textarea = textareaRef.current;
    if (!textarea || !suggestions) return;
    const base = textarea.value;
    const start = suggestions.start;
    const end = textarea.selectionStart ?? start + suggestions.query.length + 1;
    const token = tokenFor(suggestions.kind, item.name);
    const insertion = `${token} `;
    const nextText = base.slice(0, start) + insertion + base.slice(end);
    const mention: Mention = {
      kind: suggestions.kind,
      id: String(item.id),
      label: String(item.name),
      start,
      end: start + token.length
    };
    const mentions = reconcileMentions(base, current.mentions, nextText)
      .filter(existing => existing.end <= start || existing.start >= end)
      .concat(mention)
      .sort((a, b) => a.start - b.start);

    skipInputRef.current = nextText;
    textarea.focus();
    textarea.setSelectionRange(start, end);
    let inserted = false;
    try {
      inserted = document.execCommand('insertText', false, insertion);
    } catch {
      inserted = false;
    }
    if (!inserted) textarea.setRangeText(insertion, start, end, 'end');
    const nextCaret = start + insertion.length;
    textarea.setSelectionRange(nextCaret, nextCaret);
    setCaretIndex(nextCaret);
    commit({ text: nextText, mentions });
    onMentionAdd(mention);
    setSuggestions(null);
    setActive(0);
  };

  const removeMention = (mention: Mention) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const base = textarea.value;
    const nextText = base.slice(0, mention.start) + base.slice(mention.end);
    const mentions = reconcileMentions(base, current.mentions, nextText);
    skipInputRef.current = nextText;
    textarea.focus();
    textarea.setSelectionRange(mention.start, mention.end);
    let removed = false;
    try {
      removed = document.execCommand('delete');
    } catch {
      removed = false;
    }
    if (!removed) textarea.setRangeText('', mention.start, mention.end, 'end');
    textarea.setSelectionRange(mention.start, mention.start);
    setCaretIndex(mention.start);
    commit({ text: nextText, mentions });
    setSuggestions(null);
  };

  const submit = () => {
    if (!current.text.trim()) return;
    onSubmit(current);
    setSuggestions(null);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent?.isComposing || composingRef.current) return;
    const textarea = event.currentTarget;
    const caret = textarea.selectionStart ?? 0;
    const collapsed = textarea.selectionStart === textarea.selectionEnd;

    if (suggestions && results.length > 0) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        setActive(index => (index + direction + results.length) % results.length);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        choose(results[active]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissedRef.current = `${suggestions.kind}:${suggestions.start}:${suggestions.query}`;
        setSuggestions(null);
        return;
      }
    }

    if (event.key === 'Enter' && submitOnEnter && !event.shiftKey) {
      event.preventDefault();
      submit();
      return;
    }

    if (collapsed && (event.key === 'Backspace' || event.key === 'Delete')) {
      const mention =
        event.key === 'Backspace'
          ? current.mentions.find(item => item.end === caret)
          : current.mentions.find(item => item.start === caret);
      if (mention) {
        event.preventDefault();
        removeMention(mention);
        return;
      }
    }

    if (collapsed && !event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const mention =
        event.key === 'ArrowLeft'
          ? current.mentions.find(item => item.end === caret)
          : current.mentions.find(item => item.start === caret);
      if (mention) {
        event.preventDefault();
        const next = event.key === 'ArrowLeft' ? mention.start : mention.end;
        textarea.setSelectionRange(next, next);
        setCaretIndex(next);
      }
    }
  };

  useIsoLayoutEffect(() => {
    const textarea = textareaRef.current;
    const field = fieldRef.current;
    if (!textarea || !field) return undefined;
    const resize = () => {
      const width = field.clientWidth;
      if (width === lastWidthRef.current) return;
      lastWidthRef.current = width;
      textarea.style.height = 'auto';
      const styles = window.getComputedStyle(textarea);
      const lineHeight = parseFloat(styles.lineHeight) || 22;
      const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const min = lineHeight * Math.max(1, Number(minRows) || 1) + padding;
      const max = lineHeight * Math.max(Number(minRows) || 1, Number(maxRows) || 8) + padding;
      const next = Math.min(max, Math.max(min, textarea.scrollHeight));
      textarea.style.height = `${next}px`;
      textarea.style.overflowY = textarea.scrollHeight > max + 0.5 ? 'auto' : 'hidden';
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(field);
    return () => observer.disconnect();
  }, [current.text, minRows, maxRows]);

  useIsoLayoutEffect(() => {
    if (!suggestions) return undefined;
    let frame = 0;
    const measure = () => {
      const field = fieldRef.current;
      const mirror = mirrorRef.current;
      const marker = caretRef.current;
      if (!field || !mirror || !marker) return;
      const styles = window.getComputedStyle(mirror);
      const lineHeight = parseFloat(styles.lineHeight) || 22;
      const fieldRect = field.getBoundingClientRect();
      const roomBelow = window.innerHeight - fieldRect.bottom;
      const nextPlacement: 'top' | 'bottom' =
        placement === 'top' || (placement === 'auto' && roomBelow < 300 && fieldRect.top > roomBelow)
          ? 'top'
          : 'bottom';
      setPanelPlacement(nextPlacement);
      setCaretSpot({
        left: marker.offsetLeft,
        top: marker.offsetTop,
        lineHeight,
        width: field.clientWidth,
        height: field.clientHeight
      });
    };
    measure();
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [suggestions, caretIndex, current.text, placement]);

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
    insert: (text: string) => insertText(text),
    openSuggestions: (kind: MentionKind) => {
      const textarea = textareaRef.current;
      if (!textarea || (kind !== 'person' && kind !== 'channel')) return;
      const focused = document.activeElement === textarea;
      const caret = focused
        ? (textarea.selectionStart ?? textarea.value.length)
        : (lastCaretRef.current ?? textarea.value.length);
      const before = textarea.value.slice(0, caret);
      const space = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
      insertText(`${space}${kind === 'person' ? '@' : '#'}`);
    },
    clear: () => {
      commit({ text: '', mentions: [] });
      setSuggestions(null);
      setCaretIndex(0);
      textareaRef.current?.focus();
    },
    get textarea() {
      return textareaRef.current;
    }
  }));

  const segments = useMemo(() => {
    const output: Array<{ key: string; text: string; mention?: Mention }> = [];
    let cursor = 0;
    for (const mention of current.mentions) {
      if (mention.start > cursor)
        output.push({ key: `text-${cursor}`, text: current.text.slice(cursor, mention.start) });
      output.push({
        key: `mention-${mention.start}`,
        text: current.text.slice(mention.start, mention.end),
        mention
      });
      cursor = mention.end;
    }
    if (cursor < current.text.length) output.push({ key: `text-${cursor}`, text: current.text.slice(cursor) });
    return output;
  }, [current.text, current.mentions]);

  const panelWidth = caretSpot ? Math.max(200, Math.min(272, caretSpot.width - 12)) : 272;
  const panelLeft = caretSpot ? clamp(caretSpot.left, 6, Math.max(6, caretSpot.width - panelWidth - 6)) : 6;
  const panelStyle: CSSProperties | undefined = caretSpot
    ? panelPlacement === 'top'
      ? {
          left: `${panelLeft}px`,
          width: `${panelWidth}px`,
          bottom: `${caretSpot.height - caretSpot.top + 8}px`
        }
      : {
          left: `${panelLeft}px`,
          width: `${panelWidth}px`,
          top: `${Math.min(caretSpot.top + caretSpot.lineHeight + 8, caretSpot.height + 6)}px`
        }
    : undefined;

  const expanded = Boolean(suggestions && results.length > 0);
  const optionId = (index: number) => `${listId}-${index}`;
  const rootStyle = { ...(THEMES[theme] ?? THEMES.dark), ...(rest.style as CSSProperties) } as CSSProperties;

  return (
    <div
      {...rest}
      className={`${ROOT_CLASS}${className ? ` ${className}` : ''}`}
      data-theme={theme === 'light' ? 'light' : 'dark'}
      data-disabled={disabled ? '' : undefined}
      style={rootStyle}
    >
      <div ref={fieldRef} className={FIELD_CLASS}>
        <div className={MIRROR_CLASS} aria-hidden="true">
          {segments.map(segment =>
            segment.mention ? (
              <span key={segment.key} className={TOKEN_CLASS} data-kind={segment.mention.kind}>
                {segment.text}
              </span>
            ) : (
              <span key={segment.key}>{segment.text}</span>
            )
          )}
          {current.text.endsWith('\n') ? '\n' : null}
        </div>

        <div ref={mirrorRef} className={CARET_MIRROR_CLASS} aria-hidden="true">
          {current.text.slice(0, caretIndex)}
          <span ref={caretRef} className="inline-block h-[1em] w-0 align-text-bottom" />
        </div>

        <textarea
          ref={textareaRef}
          id={id}
          name={name}
          className={INPUT_CLASS}
          value={current.text}
          placeholder={placeholder}
          rows={Math.max(1, Number(minRows) || 1)}
          disabled={disabled}
          spellCheck={false}
          role="combobox"
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-activedescendant={expanded ? optionId(active) : undefined}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onSelect={handleSelect}
          onClick={handleSelect}
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionEnd={() => {
            composingRef.current = false;
          }}
        />
      </div>

      {expanded && suggestions && (
        <div className={PANEL_CLASS} data-placement={panelPlacement} style={panelStyle}>
          <div className={HEAD_CLASS}>
            <span>{suggestions.kind === 'person' ? 'People' : 'Channels'}</span>
            <span className={HINT_CLASS}>↑↓ · Enter</span>
          </div>
          <ul
            id={listId}
            className={LIST_CLASS}
            role="listbox"
            aria-label={suggestions.kind === 'person' ? 'People' : 'Channels'}
          >
            {results.map((item, index) => (
              <li
                key={`${suggestions.kind}-${item.id}`}
                id={optionId(index)}
                className={OPTION_CLASS}
                role="option"
                aria-selected={index === active}
                data-active={index === active ? '' : undefined}
                onMouseDown={event => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(item)}
              >
                {suggestions.kind === 'person' ? (
                  <span
                    className={AVATAR_CLASS}
                    style={{ background: 'avatar' in item && item.avatar ? undefined : gradientFor(item.name) }}
                  >
                    {'avatar' in item && item.avatar ? (
                      <img src={item.avatar} alt="" loading="lazy" />
                    ) : (
                      initials(item.name)
                    )}
                  </span>
                ) : (
                  <span className={CHANNEL_CLASS}>#</span>
                )}
                <span className={OPTION_TEXT_CLASS}>
                  <span className={OPTION_NAME_CLASS}>{item.name}</span>
                  <span className={OPTION_META_CLASS}>
                    {suggestions.kind === 'person'
                      ? ('role' in item && item.role) || 'Teammate'
                      : [
                          'description' in item ? item.description : null,
                          'members' in item && item.members ? `${item.members} members` : null
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <span className={SR_CLASS} role="status" aria-live="polite">
        {suggestions
          ? expanded
            ? `${results.length} ${
                suggestions.kind === 'person'
                  ? results.length === 1
                    ? 'person'
                    : 'people'
                  : results.length === 1
                    ? 'channel'
                    : 'channels'
              }`
            : 'No matches'
          : ''}
      </span>
    </div>
  );
});

export { MentionInput };
export default MentionInput;
