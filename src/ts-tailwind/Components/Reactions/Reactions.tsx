'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode
} from 'react';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface ReactionOption {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface Reaction {
  id: string;
  count: number;
  reacted: boolean;
}

export interface ReactionChange {
  id: string;
  reacted: boolean;
}

export interface ReactionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue'> {
  options?: ReactionOption[];
  value?: Reaction[];
  defaultValue?: Reaction[];
  onValueChange?: (next: Reaction[], change: ReactionChange) => void;
  label?: string;
  showAdd?: boolean;
  theme?: 'dark' | 'light';
  accentColor?: string;
  className?: string;
  style?: CSSProperties;
}

interface NormalizedOption {
  id: string;
  label: string;
  icon: ReactNode | null;
}

interface Spot {
  left: number;
  top: number;
  width: number;
  height: number;
}

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--rx-pill': 'rgba(255, 255, 255, 0.05)',
    '--rx-border': 'rgba(255, 255, 255, 0.1)',
    '--rx-border-strong': 'rgba(255, 255, 255, 0.18)',
    '--rx-ink': '#f4f4f5',
    '--rx-muted': 'rgba(244, 244, 245, 0.6)',
    '--rx-accent': '#a78bfa',
    '--rx-accent-soft': 'color-mix(in srgb, var(--rx-accent) 16%, transparent)',
    '--rx-accent-border': 'color-mix(in srgb, var(--rx-accent) 42%, transparent)',
    '--rx-accent-ink': 'color-mix(in srgb, var(--rx-accent) 70%, white)',
    '--rx-hover': 'rgba(255, 255, 255, 0.06)',
    '--rx-panel': 'rgba(27, 26, 33, 0.94)',
    '--rx-panel-border': 'rgba(255, 255, 255, 0.11)',
    '--rx-panel-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -10px rgba(0, 0, 0, 0.55)'
  },
  light: {
    '--rx-pill': 'rgba(255, 255, 255, 0.78)',
    '--rx-border': 'rgba(24, 24, 27, 0.11)',
    '--rx-border-strong': 'rgba(24, 24, 27, 0.2)',
    '--rx-ink': '#27272a',
    '--rx-muted': 'rgba(39, 39, 42, 0.58)',
    '--rx-accent': '#7c3aed',
    '--rx-accent-soft': 'color-mix(in srgb, var(--rx-accent) 16%, transparent)',
    '--rx-accent-border': 'color-mix(in srgb, var(--rx-accent) 42%, transparent)',
    '--rx-accent-ink': 'color-mix(in srgb, var(--rx-accent) 82%, black)',
    '--rx-hover': 'rgba(24, 24, 27, 0.055)',
    '--rx-panel': 'rgba(255, 255, 255, 0.96)',
    '--rx-panel-border': 'rgba(24, 24, 27, 0.1)',
    '--rx-panel-shadow': '0 24px 48px -24px rgba(24, 24, 27, 0.32), 0 6px 18px -10px rgba(24, 24, 27, 0.18)'
  }
};

const ROOT_CLASS =
  'relative inline-flex max-w-full flex-col items-start font-[inherit] text-[color:var(--rx-ink)] [-webkit-tap-highlight-color:transparent]';
const BAR_CLASS = 'flex flex-wrap items-center gap-1.5';
const PILL_CLASS =
  'inline-flex h-8 cursor-pointer items-center gap-[5px] rounded-full border border-[color:var(--rx-border)] bg-[var(--rx-pill)] py-0 pr-2.5 pl-[7px] font-[inherit] text-xs text-[color:var(--rx-ink)] backdrop-blur-[10px] [transition:background-color_.18s_ease,border-color_.18s_ease,transform_.18s_ease,color_.18s_ease] hover:border-[color:var(--rx-border-strong)] hover:bg-[var(--rx-hover)] active:scale-[.96] data-[reacted]:border-[color:var(--rx-accent-border)] data-[reacted]:bg-[var(--rx-accent-soft)] data-[reacted]:text-[color:var(--rx-accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--rx-accent)]';
const GLYPH_CLASS = 'grid h-5 w-5 place-items-center text-[15px] leading-none';
const COUNT_CLASS = 'inline-flex h-4 items-center overflow-hidden text-xs font-semibold tabular-nums tracking-[.01em]';
const DIGIT_CLASS = 'inline-block min-w-[.56em] text-center leading-4';
const ADD_CLASS =
  'group grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-dashed border-[color:var(--rx-border-strong)] bg-transparent p-0 text-[color:var(--rx-muted)] [transition:background-color_.18s_ease,border-color_.18s_ease,color_.18s_ease] hover:border-solid hover:bg-[var(--rx-hover)] hover:text-[color:var(--rx-ink)] data-[open]:border-solid data-[open]:bg-[var(--rx-hover)] data-[open]:text-[color:var(--rx-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--rx-accent)]';
const PLUS_CLASS = 'grid place-items-center [transition:transform_.28s_cubic-bezier(.22,1,.36,1)]';
const PICKER_CLASS =
  'absolute bottom-[calc(100%+10px)] left-0 z-30 flex max-w-[min(320px,calc(100vw-32px))] origin-[22px_100%] flex-wrap gap-0.5 rounded-[18px] border border-[color:var(--rx-panel-border)] bg-[var(--rx-panel)] p-1.5 shadow-[var(--rx-panel-shadow)] backdrop-blur-xl backdrop-saturate-150';
const HIGHLIGHT_CLASS =
  'pointer-events-none absolute top-0 left-0 z-0 rounded-xl bg-[var(--rx-hover)] [transition:transform_.32s_cubic-bezier(.22,1,.36,1),width_.32s_cubic-bezier(.22,1,.36,1),height_.32s_cubic-bezier(.22,1,.36,1)]';
const OPTION_CLASS =
  'relative z-[1] flex h-14 w-14 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-xl border-0 bg-transparent p-0 font-[inherit] text-[color:var(--rx-muted)] transition-colors hover:text-[color:var(--rx-accent-ink)] data-[reacted]:text-[color:var(--rx-accent-ink)] focus-visible:outline-none focus-visible:[box-shadow:inset_0_0_0_2px_var(--rx-accent-border)]';
const OPTION_GLYPH_CLASS = 'grid h-6 place-items-center text-xl leading-none';
const OPTION_LABEL_CLASS = 'whitespace-nowrap text-[10px] font-semibold leading-none tracking-[.01em]';
const SR_CLASS = 'absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]';

const normalizeOptions = (options: ReactionOption[]): NormalizedOption[] =>
  (Array.isArray(options) ? options : [])
    .filter(option => option && option.id !== undefined && option.id !== null && option.label !== undefined)
    .map(option => ({
      id: String(option.id),
      label: String(option.label),
      icon: option.icon ?? null
    }));

const normalizeValue = (value: Reaction[] | undefined, ids: Set<string>): Reaction[] =>
  (Array.isArray(value) ? value : [])
    .filter(item => item && ids.has(String(item.id)) && Number(item.count) > 0)
    .map(item => ({
      id: String(item.id),
      count: Math.max(1, Math.floor(Number(item.count) || 0)),
      reacted: Boolean(item.reacted)
    }));

const describe = (label: string, count: number, reacted: boolean) =>
  `${label}, ${count} ${count === 1 ? 'reaction' : 'reactions'}${reacted ? ', including yours' : ''}`;

function Zero() {
  return <span className={`${GLYPH_CLASS} w-0.5`} aria-hidden="true" />;
}

function Count({ value, direction }: { value: number; direction?: 'up' | 'down' }) {
  return (
    <span className={COUNT_CLASS} aria-hidden="true">
      {String(value)
        .split('')
        .map((digit, index) => (
          <span key={`${index}-${digit}`} className={DIGIT_CLASS} data-dir={direction}>
            {digit}
          </span>
        ))}
    </span>
  );
}

export default function Reactions({
  options = [],
  value,
  defaultValue = [],
  onValueChange = () => {},
  label = 'Reactions',
  showAdd = true,
  theme = 'dark',
  accentColor = '',
  className = '',
  style,
  ...rest
}: ReactionsProps) {
  const reactId = useId();
  const panelId = `${reactId}-picker`;
  const list = useMemo(() => normalizeOptions(options), [options]);
  const ids = useMemo(() => new Set(list.map(option => option.id)), [list]);
  const optionMap = useMemo(() => new Map(list.map(option => [option.id, option])), [list]);
  const controlled = Array.isArray(value);
  const [internal, setInternal] = useState<Reaction[]>(() => normalizeValue(defaultValue, ids));
  const reactions = normalizeValue(controlled ? value : internal, ids);

  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [message, setMessage] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousCounts = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    previousCounts.current = new Map(reactions.map(item => [item.id, item.count]));
  }, [reactions]);

  useEffect(() => {
    if (!showAdd) setOpen(false);
  }, [showAdd]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    setHighlight(0);
    const frame = requestAnimationFrame(() => {
      optionRefs.current[0]?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useIsoLayoutEffect(() => {
    if (!open) return;
    const option = optionRefs.current[highlight];
    if (!option) return;
    setSpot({
      left: option.offsetLeft,
      top: option.offsetTop,
      width: option.offsetWidth,
      height: option.offsetHeight
    });
  }, [open, highlight, list.length]);

  const apply = (id: string, origin: 'pill' | 'picker') => {
    const option = optionMap.get(id);
    if (!option) return;
    const existing = reactions.find(item => item.id === id);
    const reacted = !existing?.reacted;
    let next: Reaction[];

    if (existing && !reacted) {
      const count = existing.count - 1;
      next =
        count <= 0
          ? reactions.filter(item => item.id !== id)
          : reactions.map(item => (item.id === id ? { ...item, count, reacted: false } : item));
    } else if (existing) {
      next = reactions.map(item => (item.id === id ? { ...item, count: item.count + 1, reacted: true } : item));
    } else {
      next = [...reactions, { id, count: 1, reacted: true }];
    }

    if (!controlled) setInternal(next);
    onValueChange(next, { id, reacted });

    const nextTotal = next.reduce((sum, item) => sum + item.count, 0);
    const plural = nextTotal === 1 ? 'reaction' : 'reactions';
    setMessage(
      reacted ? `${option.label} added. ${nextTotal} ${plural}.` : `${option.label} removed. ${nextTotal} ${plural}.`
    );

    if (origin === 'pill' && !next.some(item => item.id === id)) {
      requestAnimationFrame(() => addRef.current?.focus({ preventScroll: true }));
    }
  };

  const choose = (id: string) => {
    apply(id, 'picker');
    setOpen(false);
    addRef.current?.focus({ preventScroll: true });
  };

  const onPickerKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!list.length) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      addRef.current?.focus({ preventScroll: true });
      return;
    }

    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (highlight + 1) % list.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (highlight - 1 + list.length) % list.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    if (next === null) return;

    event.preventDefault();
    setHighlight(next);
    optionRefs.current[next]?.focus({ preventScroll: true });
  };

  const directionFor = (id: string, count: number): 'up' | 'down' | undefined => {
    const before = previousCounts.current.get(id);
    if (before === undefined || before === count) return undefined;
    return count > before ? 'up' : 'down';
  };

  const rootStyle = {
    ...(THEMES[theme] ?? THEMES.dark),
    ...(accentColor ? { '--rx-accent': accentColor } : {}),
    ...style
  } as CSSProperties;

  return (
    <div
      {...rest}
      ref={rootRef}
      className={`${ROOT_CLASS}${className ? ` ${className}` : ''}`}
      data-theme={theme === 'light' ? 'light' : 'dark'}
      role="group"
      aria-label={label}
      style={rootStyle}
    >
      <div className={BAR_CLASS}>
        {reactions.map(item => {
          const option = optionMap.get(item.id);
          if (!option) return null;
          return (
            <button
              key={item.id}
              type="button"
              className={PILL_CLASS}
              data-reacted={item.reacted ? '' : undefined}
              aria-pressed={item.reacted}
              aria-label={describe(option.label, item.count, item.reacted)}
              onClick={() => apply(item.id, 'pill')}
            >
              {option.icon ? (
                <span key={`${item.id}-${item.count}-${item.reacted}`} className={GLYPH_CLASS} aria-hidden="true">
                  {option.icon}
                </span>
              ) : (
                <Zero />
              )}
              <Count value={item.count} direction={directionFor(item.id, item.count)} />
            </button>
          );
        })}

        {showAdd && (
          <button
            ref={addRef}
            type="button"
            className={ADD_CLASS}
            data-open={open ? '' : undefined}
            aria-label={open ? 'Close reaction picker' : 'Add reaction'}
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={() => setOpen(current => !current)}
          >
            <span className={PLUS_CLASS} style={{ transform: open ? 'rotate(45deg)' : 'none' }} aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2.25v9.5M2.25 7h9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        )}
      </div>

      {open && list.length > 0 && (
        <div
          id={panelId}
          className={PICKER_CLASS}
          role="toolbar"
          aria-label="Pick a reaction"
          onKeyDown={onPickerKeyDown}
        >
          <span
            className={HIGHLIGHT_CLASS}
            style={
              spot
                ? {
                    width: `${spot.width}px`,
                    height: `${spot.height}px`,
                    transform: `translate3d(${spot.left}px, ${spot.top}px, 0)`
                  }
                : { opacity: 0 }
            }
            aria-hidden="true"
          />
          {list.map((option, index) => {
            const state = reactions.find(item => item.id === option.id);
            return (
              <button
                key={option.id}
                ref={element => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                className={OPTION_CLASS}
                data-reacted={state?.reacted ? '' : undefined}
                tabIndex={index === highlight ? 0 : -1}
                aria-pressed={Boolean(state?.reacted)}
                aria-label={state ? describe(option.label, state.count, state.reacted) : option.label}
                onPointerEnter={() => setHighlight(index)}
                onFocus={() => setHighlight(index)}
                onClick={() => choose(option.id)}
              >
                <span className={OPTION_GLYPH_CLASS} aria-hidden="true">
                  {option.icon ?? option.label.slice(0, 1)}
                </span>
                <span className={OPTION_LABEL_CLASS} aria-hidden="true">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <span className={SR_CLASS} role="status" aria-live="polite">
        {message}
      </span>
    </div>
  );
}
