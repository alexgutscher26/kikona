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

import './Reactions.css';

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
  return <span className="reactions__glyph reactions__glyph--empty" aria-hidden="true" />;
}

function Count({ value, direction }: { value: number; direction?: 'up' | 'down' }) {
  return (
    <span className="reactions__count" aria-hidden="true">
      {String(value)
        .split('')
        .map((digit, index) => (
          <span key={`${index}-${digit}`} className="reactions__digit" data-dir={direction}>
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

  const rootStyle = (accentColor ? { '--rx-accent': accentColor, ...style } : style) as CSSProperties;

  return (
    <div
      {...rest}
      ref={rootRef}
      className={`reactions${className ? ` ${className}` : ''}`}
      data-theme={theme === 'light' ? 'light' : 'dark'}
      role="group"
      aria-label={label}
      style={rootStyle}
    >
      <div className="reactions__bar">
        {reactions.map(item => {
          const option = optionMap.get(item.id);
          if (!option) return null;
          return (
            <button
              key={item.id}
              type="button"
              className="reactions__pill"
              aria-pressed={item.reacted}
              aria-label={describe(option.label, item.count, item.reacted)}
              onClick={() => apply(item.id, 'pill')}
            >
              {option.icon ? (
                <span key={`${item.id}-${item.count}-${item.reacted}`} className="reactions__glyph" aria-hidden="true">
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
            className="reactions__add"
            aria-label={open ? 'Close reaction picker' : 'Add reaction'}
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={() => setOpen(current => !current)}
          >
            <span className="reactions__plus" aria-hidden="true">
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
          className="reactions__picker"
          role="toolbar"
          aria-label="Pick a reaction"
          onKeyDown={onPickerKeyDown}
        >
          <span
            className="reactions__highlight"
            data-ready={spot ? '' : undefined}
            style={
              spot
                ? {
                    width: `${spot.width}px`,
                    height: `${spot.height}px`,
                    transform: `translate3d(${spot.left}px, ${spot.top}px, 0)`
                  }
                : undefined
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
                className="reactions__option"
                data-reacted={state?.reacted ? '' : undefined}
                tabIndex={index === highlight ? 0 : -1}
                aria-pressed={Boolean(state?.reacted)}
                aria-label={state ? describe(option.label, state.count, state.reacted) : option.label}
                onPointerEnter={() => setHighlight(index)}
                onFocus={() => setHighlight(index)}
                onClick={() => choose(option.id)}
              >
                <span className="reactions__option-glyph" aria-hidden="true">
                  {option.icon ?? option.label.slice(0, 1)}
                </span>
                <span className="reactions__option-label" aria-hidden="true">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <span className="reactions__sr" role="status" aria-live="polite">
        {message}
      </span>
    </div>
  );
}
