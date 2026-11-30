'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

export type CapabilityRisk = 'low' | 'moderate' | 'high';

export interface CapabilityItem {
  id: string;
  name: string;
  category: string;
  risk: CapabilityRisk;
  active?: boolean;
  audit?: boolean;
}

export interface CapabilityMatrixProps {
  initialCapabilities?: CapabilityItem[];
  autoPlay?: boolean;
  speed?: number;
  cycle?: boolean;
  pauseOnHover?: boolean;
  theme?: 'dark' | 'light';
  onSequenceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

const STEP_MS = 1900;
const VERIFY_MS = 720;
const HOLD_MS = 2200;

const RISK_LABEL: Record<CapabilityRisk, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High'
};

const DEFAULT_CAPABILITIES: CapabilityItem[] = [
  {
    id: 'mcp-filesystem',
    name: 'MCP Filesystem',
    category: 'System',
    risk: 'moderate',
    active: true
  },
  {
    id: 'vector-rag',
    name: 'Vector RAG Engine',
    category: 'Search',
    risk: 'low',
    active: true
  },
  {
    id: 'ast-codemod',
    name: 'AST Codemod Engine',
    category: 'Code',
    risk: 'high',
    active: false
  },
  {
    id: 'microvm',
    name: 'MicroVM Sandbox',
    category: 'System',
    risk: 'high',
    active: false
  },
  {
    id: 'headless-browser',
    name: 'Headless Agent Browser',
    category: 'Search',
    risk: 'moderate',
    active: false
  },
  {
    id: 'otel-probe',
    name: 'OpenTelemetry Probe',
    category: 'Infra',
    risk: 'low',
    active: true
  },
  {
    id: 'kms-vault',
    name: 'KMS Token Vault',
    category: 'Security',
    risk: 'high',
    active: true
  },
  {
    id: 'cluster-dispatcher',
    name: 'Cluster Dispatcher',
    category: 'Infra',
    risk: 'high',
    active: true,
    audit: true
  }
];

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--cap-surface': '#141416',
    '--cap-sheen': 'radial-gradient(120% 100% at 10% -30%, rgba(56, 189, 248, 0.1), transparent 60%)',
    '--cap-panel': '#0c0c0e',
    '--cap-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.022), transparent 40%)',
    '--cap-row': '#19191c',
    '--cap-row-available': '#121214',
    '--cap-row-hover': '#1f1f23',
    '--cap-line': 'rgba(255, 255, 255, 0.07)',
    '--cap-line-strong': 'rgba(255, 255, 255, 0.14)',
    '--cap-ink': '#f4f4f6',
    '--cap-muted': 'rgba(244, 244, 246, 0.52)',
    '--cap-faint': 'rgba(244, 244, 246, 0.28)',
    '--cap-ok': '#34d399',
    '--cap-warn': '#fbbf24',
    '--cap-danger': '#fb7185',
    '--cap-accent': '#3b82f6',
    '--cap-shadow': '0 30px 70px -40px rgba(0, 0, 0, 0.94)'
  },
  light: {
    '--cap-surface': '#ffffff',
    '--cap-sheen': 'radial-gradient(120% 100% at 10% -30%, rgba(14, 165, 233, 0.09), transparent 60%)',
    '--cap-panel': '#f7f8fb',
    '--cap-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.9), transparent 44%)',
    '--cap-row': '#ffffff',
    '--cap-row-available': '#f2f4f8',
    '--cap-row-hover': '#eef1f6',
    '--cap-line': 'rgba(24, 24, 27, 0.08)',
    '--cap-line-strong': 'rgba(24, 24, 27, 0.16)',
    '--cap-ink': '#17171b',
    '--cap-muted': 'rgba(23, 23, 27, 0.56)',
    '--cap-faint': 'rgba(23, 23, 27, 0.3)',
    '--cap-ok': '#059669',
    '--cap-warn': '#b45309',
    '--cap-danger': '#be123c',
    '--cap-accent': '#2563eb',
    '--cap-shadow': '0 24px 60px -38px rgba(24, 24, 27, 0.35)'
  }
};

const ROW_TONE = {
  active: 'border-[var(--cap-line)] bg-[var(--cap-row)]',
  available: 'border-[var(--cap-line)] bg-[var(--cap-row-available)]',
  verifying:
    'border-[color:color-mix(in_srgb,var(--cap-warn)_34%,var(--cap-line))] bg-[color:color-mix(in_srgb,var(--cap-warn)_7%,var(--cap-row-available))]'
};

const DOT_TONE = {
  active: 'bg-[var(--cap-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cap-ok)_14%,transparent)]',
  available: 'bg-[var(--cap-faint)]',
  verifying:
    'bg-[var(--cap-warn)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cap-warn)_16%,transparent)] [animation:cap-pulse_900ms_ease-in-out_infinite]'
};

const NAME_TONE = {
  active: 'font-semibold text-[var(--cap-ink)]',
  available: 'font-medium text-[color:color-mix(in_srgb,var(--cap-ink)_74%,transparent)]',
  verifying: 'font-semibold text-[var(--cap-ink)]'
};

const RISK_TONE = {
  low: 'border-[color:color-mix(in_srgb,var(--cap-ok)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--cap-ok)_12%,transparent)] text-[color:color-mix(in_srgb,var(--cap-ok)_78%,var(--cap-ink))]',
  moderate:
    'border-[color:color-mix(in_srgb,var(--cap-warn)_32%,transparent)] bg-[color:color-mix(in_srgb,var(--cap-warn)_13%,transparent)] text-[color:color-mix(in_srgb,var(--cap-warn)_82%,var(--cap-ink))]',
  high: 'border-[color:color-mix(in_srgb,var(--cap-danger)_34%,transparent)] bg-[color:color-mix(in_srgb,var(--cap-danger)_14%,transparent)] text-[color:color-mix(in_srgb,var(--cap-danger)_82%,var(--cap-ink))]'
};

const KEYFRAMES = `@keyframes cap-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: translateY(0) } }
@keyframes cap-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalizeCapabilities = (list: CapabilityItem[] | undefined): CapabilityItem[] =>
  (Array.isArray(list) ? list : []).map((item, index) => {
    const risk: CapabilityRisk = item?.risk && RISK_LABEL[item.risk] ? item.risk : 'low';

    return {
      id: String(item?.id ?? `capability-${index + 1}`),
      name: String(item?.name ?? `Capability ${index + 1}`),
      category: String(item?.category ?? 'General'),
      risk,
      active: item?.active !== false,
      audit: Boolean(item?.audit)
    };
  });

const Grid = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[17px]"
  >
    <rect x="3.4" y="3.4" width="7" height="7" rx="2" strokeWidth="2" />
    <rect x="13.6" y="3.4" width="7" height="7" rx="2" strokeWidth="2" />
    <rect x="3.4" y="13.6" width="7" height="7" rx="2" strokeWidth="2" />
    <rect x="13.6" y="13.6" width="7" height="7" rx="2" strokeWidth="2" />
  </svg>
);

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[13px]"
  >
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" strokeWidth="2" />
  </svg>
);

const Plus = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[13px]"
  >
    <path d="M12 5.5v13M5.5 12h13" strokeWidth="2" />
  </svg>
);

const CapabilityMatrix = ({
  initialCapabilities = DEFAULT_CAPABILITIES,
  autoPlay = true,
  speed = 1,
  cycle = true,
  pauseOnHover = true,
  theme = 'dark',
  onSequenceComplete,
  className = '',
  style
}: CapabilityMatrixProps) => {
  const initial = useMemo(() => normalizeCapabilities(initialCapabilities), [initialCapabilities]);
  const signature = useMemo(() => initial.map(item => `${item.id}:${item.active}`).join('|'), [initial]);

  const initialRef = useRef<CapabilityItem[]>(initial);
  initialRef.current = initial;

  const [items, setItems] = useState<CapabilityItem[]>(initial);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [hovered, setHovered] = useState<boolean>(false);

  const suspendedRef = useRef<boolean>(false);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    setItems(initialRef.current);
    setVerifyingId(null);
    suspendedRef.current = false;
    completedRef.current = false;
  }, [signature]);

  const active = items.filter(item => item.active);
  const available = items.filter(item => !item.active);
  const total = items.length;
  const complete = total > 0 && active.length === total;
  const pace = clamp(Number(speed) || 1, 0.25, 5);

  useEffect(() => {
    if (!verifyingId) return undefined;

    const timer = window.setTimeout(
      () => {
        setItems(current => current.map(item => (item.id === verifyingId ? { ...item, active: true } : item)));
        setVerifyingId(null);
      },
      Math.round(VERIFY_MS / pace)
    );

    return () => window.clearTimeout(timer);
  }, [verifyingId, pace]);

  useEffect(() => {
    if (!autoPlay || complete || !items.length) return undefined;
    if (pauseOnHover && hovered) return undefined;

    const timer = window.setInterval(
      () => {
        if (!suspendedRef.current) {
          suspendedRef.current = true;
          const flagged = items.find(item => item.audit && item.active);

          if (flagged) {
            setItems(current => current.map(item => (item.id === flagged.id ? { ...item, active: false } : item)));
            return;
          }
        }

        const next = items.find(item => !item.active);
        if (next) setVerifyingId(next.id);
      },
      Math.round(STEP_MS / pace)
    );

    return () => window.clearInterval(timer);
  }, [autoPlay, complete, items, pace, hovered, pauseOnHover]);

  useEffect(() => {
    if (!complete) {
      completedRef.current = false;
      return undefined;
    }

    if (!completedRef.current) {
      completedRef.current = true;
      onSequenceComplete?.();
    }

    if (!cycle) return undefined;

    const timer = window.setTimeout(() => {
      setItems(initialRef.current);
      setVerifyingId(null);
      suspendedRef.current = false;
    }, HOLD_MS);

    return () => window.clearTimeout(timer);
  }, [complete, cycle, onSequenceComplete]);

  const remove = useCallback((id: string) => {
    setItems(current => current.map(item => (item.id === id ? { ...item, active: false } : item)));
  }, []);

  const activate = useCallback((id: string) => {
    setVerifyingId(current => (current === id ? current : id));
  }, []);

  const renderRow = (item: CapabilityItem) => {
    const state = verifyingId === item.id ? 'verifying' : item.active ? 'active' : 'available';
    const verifying = state === 'verifying';

    return (
      <li
        key={item.id}
        data-state={state}
        className={`flex min-h-[42px] items-center gap-[9px] rounded-[11px] border py-[7px] pl-3 pr-2 transition-[background-color,border-color,opacity] duration-200 [animation:cap-in_220ms_var(--cap-ease)_both] ${ROW_TONE[state]}`}
      >
        <span className={`size-1.5 flex-none rounded-full ${DOT_TONE[state]}`} aria-hidden="true" />
        <span className={`truncate text-[13.5px] tracking-[-0.012em] ${NAME_TONE[state]}`}>{item.name}</span>
        <span className="flex-none whitespace-nowrap text-[10.5px] tracking-[0.005em] text-[var(--cap-muted)]">
          {item.category}
        </span>
        <span
          className={`ml-auto flex-none whitespace-nowrap rounded-[7px] border px-[7px] py-px text-[9.5px] font-medium leading-[1.6] tracking-[0.005em] ${RISK_TONE[item.risk]}`}
        >
          {RISK_LABEL[item.risk]}
        </span>
        {item.active ? (
          <button
            type="button"
            onClick={() => remove(item.id)}
            aria-label={`Remove ${item.name} from active capabilities`}
            className="grid size-6 flex-none cursor-pointer place-items-center rounded-[7px] border-0 bg-transparent p-0 text-[var(--cap-muted)] transition-[background-color,color,transform] duration-150 hover:bg-[color:color-mix(in_srgb,var(--cap-ink)_8%,transparent)] hover:text-[var(--cap-ink)] active:scale-[0.92] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cap-accent)]"
          >
            <Cross />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => activate(item.id)}
            disabled={verifying}
            aria-label={`Verify and activate ${item.name}`}
            className="grid size-6 flex-none cursor-pointer place-items-center rounded-[7px] border-0 bg-transparent p-0 text-[var(--cap-muted)] transition-[background-color,color,transform] duration-150 hover:bg-[color:color-mix(in_srgb,var(--cap-ink)_8%,transparent)] hover:text-[var(--cap-ink)] active:scale-[0.92] disabled:cursor-default disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cap-accent)]"
          >
            <Plus />
          </button>
        )}
      </li>
    );
  };

  const announcement = complete
    ? `Capability audit complete. ${total} of ${total} capabilities active.`
    : `${active.length} of ${total} capabilities active.`;

  return (
    <section
      className={`w-full max-w-[560px] text-left text-[13px] leading-[1.4] [--cap-ease:cubic-bezier(0.22,1,0.36,1)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style } as CSSProperties}
      aria-label="Capability matrix"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{KEYFRAMES}</style>

      <div className="flex flex-col rounded-[26px] border border-[var(--cap-line)] bg-[var(--cap-surface)] bg-[image:var(--cap-sheen)] p-2 shadow-[var(--cap-shadow)]">
        <header className="flex items-center gap-2.5 px-1.5 pb-2.5 pt-0.5">
          <span
            className="grid size-7 flex-none place-items-center rounded-[9px] bg-[linear-gradient(145deg,#60a5fa,#2563eb_55%,#1d4ed8)] text-[#f8fbff] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_18px_-10px_rgba(37,99,235,0.9)]"
            aria-hidden="true"
          >
            <Grid />
          </span>
          <h3 className="m-0 min-w-0 truncate text-[15px] font-semibold tracking-[-0.015em] text-[var(--cap-ink)]">
            Capability Matrix
          </h3>
          <span
            className={`ml-auto flex flex-none items-center gap-1.5 rounded-full border px-[9px] py-[5px] pr-2.5 text-[10.5px] font-medium tabular-nums tracking-[0.005em] ${
              complete
                ? 'border-[color:color-mix(in_srgb,var(--cap-ok)_26%,var(--cap-line))] bg-[color:color-mix(in_srgb,var(--cap-ok)_8%,var(--cap-panel))] text-[var(--cap-ink)]'
                : 'border-[var(--cap-line)] bg-[var(--cap-panel)] text-[var(--cap-ink)]'
            }`}
          >
            <span
              className="size-1.5 rounded-full bg-[var(--cap-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cap-ok)_16%,transparent)] [animation:cap-pulse_2.4s_ease-in-out_infinite]"
              aria-hidden="true"
            />
            {active.length} / {total} active
          </span>
        </header>

        <div className="flex flex-col gap-4 overflow-hidden rounded-[18px] border border-[var(--cap-line)] bg-[var(--cap-panel)] bg-[image:var(--cap-panel-sheen)] p-3.5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 px-1.5 text-[11.5px] font-medium tracking-[0.01em] text-[var(--cap-muted)]">
              <span>Active Capabilities</span>
              <span className="tabular-nums text-[var(--cap-faint)]">{active.length}</span>
            </div>
            {active.length ? (
              <ul className="m-0 flex list-none flex-col gap-[5px] p-0">{active.map(renderRow)}</ul>
            ) : (
              <p className="m-0 px-3 pb-1 pt-3 text-[11px] font-medium text-[var(--cap-faint)]">
                No active capabilities
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 px-1.5 text-[11.5px] font-medium tracking-[0.01em] text-[var(--cap-muted)]">
              <span>Available Library</span>
              <span className="tabular-nums text-[var(--cap-faint)]">{available.length}</span>
            </div>
            {available.length ? (
              <ul className="m-0 flex list-none flex-col gap-[5px] p-0">{available.map(renderRow)}</ul>
            ) : (
              <p className="m-0 px-3 pb-1 pt-3 text-[11px] font-medium text-[var(--cap-faint)]">
                Every capability is active
              </p>
            )}
          </div>
        </div>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0_0_0_0)] [clip-path:inset(50%)]"
      >
        {announcement}
      </span>
    </section>
  );
};

export default CapabilityMatrix;
