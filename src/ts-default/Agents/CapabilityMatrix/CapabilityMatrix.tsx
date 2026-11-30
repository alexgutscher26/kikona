'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import './CapabilityMatrix.css';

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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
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
    const verifying = verifyingId === item.id;

    return (
      <li
        className="capability-matrix__row"
        data-state={verifying ? 'verifying' : item.active ? 'active' : 'available'}
        data-risk={item.risk}
        key={item.id}
      >
        <span className="capability-matrix__dot" aria-hidden="true" />
        <span className="capability-matrix__name">{item.name}</span>
        <span className="capability-matrix__category">{item.category}</span>
        <span className="capability-matrix__risk" data-risk={item.risk}>
          {RISK_LABEL[item.risk]}
        </span>
        {item.active ? (
          <button
            type="button"
            className="capability-matrix__action"
            onClick={() => remove(item.id)}
            aria-label={`Remove ${item.name} from active capabilities`}
          >
            <Cross />
          </button>
        ) : (
          <button
            type="button"
            className="capability-matrix__action"
            onClick={() => activate(item.id)}
            disabled={verifying}
            aria-label={`Verify and activate ${item.name}`}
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
      className={`capability-matrix ${className}`.trim()}
      data-theme={theme}
      data-state={complete ? 'complete' : 'auditing'}
      style={style}
      aria-label="Capability matrix"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="capability-matrix__frame">
        <header className="capability-matrix__head">
          <span className="capability-matrix__mark" aria-hidden="true">
            <Grid />
          </span>
          <h3 className="capability-matrix__title">Capability Matrix</h3>
          <span className="capability-matrix__pill" data-complete={complete ? 'true' : 'false'}>
            <span className="capability-matrix__pill-dot" aria-hidden="true" />
            {active.length} / {total} active
          </span>
        </header>

        <div className="capability-matrix__panel">
          <div className="capability-matrix__section">
            <div className="capability-matrix__section-head">
              <span>Active Capabilities</span>
              <span className="capability-matrix__section-count">{active.length}</span>
            </div>
            {active.length ? (
              <ul className="capability-matrix__list">{active.map(renderRow)}</ul>
            ) : (
              <p className="capability-matrix__empty">No active capabilities</p>
            )}
          </div>

          <div className="capability-matrix__section">
            <div className="capability-matrix__section-head">
              <span>Available Library</span>
              <span className="capability-matrix__section-count">{available.length}</span>
            </div>
            {available.length ? (
              <ul className="capability-matrix__list">{available.map(renderRow)}</ul>
            ) : (
              <p className="capability-matrix__empty">Every capability is active</p>
            )}
          </div>
        </div>
      </div>

      <span className="capability-matrix__sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </section>
  );
};

export default CapabilityMatrix;
