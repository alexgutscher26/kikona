'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

export type ClearanceRisk = 'low' | 'medium' | 'high';

export type ClearanceVerdict = 'approved' | 'rejected';

export interface ClearanceRequest {
  id?: string;
  requester?: string;
  risk?: ClearanceRisk;
  verb?: string;
  scope?: string;
  tail?: string;
  ttl?: number;
  auto?: ClearanceVerdict;
  note?: string;
}

export interface AgentClearanceDeckProps {
  initialRequests?: ClearanceRequest[];
  autoPlay?: boolean;
  speed?: number;
  cycle?: boolean;
  pauseOnHover?: boolean;
  theme?: 'dark' | 'light';
  onSequenceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

type DeckRequest = {
  id: string;
  requester: string;
  risk: ClearanceRisk;
  verb: string;
  scope: string;
  tail: string;
  ttl: number;
  auto: ClearanceVerdict;
  note: string;
};

type Decision = {
  index: number;
  id: string;
  requester: string;
  verdict: ClearanceVerdict;
  source: 'operator' | 'policy';
  note: string;
};

type Phase = 'pending' | 'resolved' | 'done';

type SegmentState = ClearanceVerdict | 'active' | 'pending';

const FLASH = 780;
const HOLD = 2400;

const RISK_LABEL = {
  low: 'Low risk',
  medium: 'Medium risk',
  high: 'High risk'
};

const CLEARANCE_REQUESTS: ClearanceRequest[] = [
  {
    id: 'clr_7f3a',
    requester: 'Vault Sentinel',
    risk: 'low',
    verb: 'Inspect file',
    scope: 'env.vault.enc',
    ttl: 5.2,
    auto: 'approved',
    note: 'Read-only scope'
  },
  {
    id: 'clr_2b19',
    requester: 'IAM Supervisor',
    risk: 'high',
    verb: 'Execute',
    scope: 'revoke-all-session-tokens',
    tail: 'on edge auth nodes',
    ttl: 7,
    auto: 'rejected',
    note: 'Above the standing risk ceiling'
  },
  {
    id: 'clr_9c04',
    requester: 'Deploy Warden',
    risk: 'medium',
    verb: 'Grant',
    scope: 'write:prod-deployments',
    tail: 'for 45 minutes',
    ttl: 6.2,
    auto: 'approved',
    note: 'Time-boxed grant'
  },
  {
    id: 'clr_5e71',
    requester: 'Schema Auditor',
    risk: 'medium',
    verb: 'Apply migration',
    scope: '2026_11_add_tenant_keys.sql',
    tail: 'to the primary replica',
    ttl: 6.6,
    auto: 'approved',
    note: 'Reviewed against the schema diff'
  },
  {
    id: 'clr_3a86',
    requester: 'Billing Reconciler',
    risk: 'low',
    verb: 'Read',
    scope: 'ledger:export',
    tail: 'capped at 500 rows',
    ttl: 5.4,
    auto: 'approved',
    note: 'Row cap enforced'
  },
  {
    id: 'clr_8d20',
    requester: 'Sandbox Runner',
    risk: 'high',
    verb: 'Escalate to',
    scope: 'container:privileged',
    tail: 'on build-07',
    ttl: 7.4,
    auto: 'rejected',
    note: 'Root in a shared build host'
  },
  {
    id: 'clr_1f45',
    requester: 'Compliance Clerk',
    risk: 'low',
    verb: 'Sign',
    scope: 'dpa-2026-q4.pdf',
    tail: 'with the KMS key',
    ttl: 5.6,
    auto: 'approved',
    note: 'Template matches the signed policy'
  }
];

const THEMES = {
  dark: {
    '--acd-surface': '#0b0b0e',
    '--acd-sheen': 'radial-gradient(140% 110% at 6% -24%, rgba(56, 189, 248, 0.16), transparent 56%)',
    '--acd-panel': '#121216',
    '--acd-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 46%)',
    '--acd-line': 'rgba(255, 255, 255, 0.08)',
    '--acd-line-strong': 'rgba(255, 255, 255, 0.16)',
    '--acd-ink': '#f4f4f6',
    '--acd-muted': 'rgba(244, 244, 246, 0.56)',
    '--acd-faint': 'rgba(244, 244, 246, 0.34)',
    '--acd-ok': '#34d399',
    '--acd-warn': '#fbbf24',
    '--acd-danger': '#fb7185',
    '--acd-accent': '#38bdf8',
    '--acd-shadow': '0 30px 70px -36px rgba(0, 0, 0, 0.92)',
    '--acd-approve-bg': '#f5f5f7',
    '--acd-approve-hover': '#ffffff',
    '--acd-approve-ink': '#08080a'
  },
  light: {
    '--acd-surface': '#ffffff',
    '--acd-sheen': 'radial-gradient(140% 110% at 6% -24%, rgba(14, 165, 233, 0.14), transparent 56%)',
    '--acd-panel': '#f7f8fb',
    '--acd-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.9), transparent 52%)',
    '--acd-line': 'rgba(24, 24, 27, 0.09)',
    '--acd-line-strong': 'rgba(24, 24, 27, 0.16)',
    '--acd-ink': '#17171b',
    '--acd-muted': 'rgba(23, 23, 27, 0.6)',
    '--acd-faint': 'rgba(23, 23, 27, 0.36)',
    '--acd-ok': '#059669',
    '--acd-warn': '#b45309',
    '--acd-danger': '#be123c',
    '--acd-accent': '#0284c7',
    '--acd-shadow': '0 26px 60px -34px rgba(24, 24, 27, 0.35)',
    '--acd-approve-bg': '#17171b',
    '--acd-approve-hover': '#26262c',
    '--acd-approve-ink': '#f7f7f9'
  }
};

const RISK_TONE = {
  low: 'border-[color:color-mix(in_srgb,var(--acd-ok)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--acd-ok)_12%,transparent)] text-[color:color-mix(in_srgb,var(--acd-ok)_80%,var(--acd-ink))]',
  medium:
    'border-[color:color-mix(in_srgb,var(--acd-warn)_32%,transparent)] bg-[color:color-mix(in_srgb,var(--acd-warn)_13%,transparent)] text-[color:color-mix(in_srgb,var(--acd-warn)_82%,var(--acd-ink))]',
  high: 'border-[color:color-mix(in_srgb,var(--acd-danger)_34%,transparent)] bg-[color:color-mix(in_srgb,var(--acd-danger)_14%,transparent)] text-[color:color-mix(in_srgb,var(--acd-danger)_82%,var(--acd-ink))]'
};

const PANEL_TONE = {
  low: 'border-[var(--acd-line)]',
  medium: 'border-[color:color-mix(in_srgb,var(--acd-warn)_18%,var(--acd-line))]',
  high: 'border-[color:color-mix(in_srgb,var(--acd-danger)_20%,var(--acd-line))]'
};

const TIMER_TONE = {
  low: 'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--acd-accent)_70%,transparent),var(--acd-accent))] shadow-[0_0_10px_-2px_var(--acd-accent)]',
  medium:
    'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--acd-warn)_60%,transparent),var(--acd-warn))] shadow-[0_0_10px_-2px_var(--acd-warn)]',
  high: 'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--acd-danger)_60%,transparent),var(--acd-danger))] shadow-[0_0_10px_-2px_var(--acd-danger)]'
};

const VERDICT_TONE = {
  approved: 'text-[color:color-mix(in_srgb,var(--acd-ok)_82%,var(--acd-ink))]',
  rejected: 'text-[color:color-mix(in_srgb,var(--acd-danger)_84%,var(--acd-ink))]'
};

const SEGMENT_TONE = {
  approved: 'w-[15px] bg-[var(--acd-ok)] shadow-[0_0_10px_-1px_color-mix(in_srgb,var(--acd-ok)_55%,transparent)]',
  rejected:
    'w-[15px] bg-[var(--acd-danger)] shadow-[0_0_10px_-1px_color-mix(in_srgb,var(--acd-danger)_55%,transparent)]',
  active: 'w-[26px] bg-[var(--acd-ink)] shadow-[0_0_12px_-2px_color-mix(in_srgb,var(--acd-ink)_60%,transparent)]',
  pending: ''
};

const KEYFRAMES = `@keyframes acd-in { from { opacity: 0; transform: translateY(5px) } to { opacity: 1; transform: translateY(0) } }
@keyframes acd-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalizeRequests = (list: ClearanceRequest[]): DeckRequest[] =>
  (Array.isArray(list) ? list : []).map((request, index) => ({
    id: String(request?.id ?? `clearance-${index + 1}`),
    requester: String(request?.requester ?? `Agent ${index + 1}`),
    risk: request?.risk === 'high' ? 'high' : request?.risk === 'medium' ? 'medium' : 'low',
    verb: String(request?.verb ?? 'Request'),
    scope: String(request?.scope ?? 'scope:unknown'),
    tail: request?.tail ? String(request.tail) : '',
    ttl: clamp(Number(request?.ttl) || 6, 2, 30),
    auto: request?.auto === 'rejected' ? 'rejected' : 'approved',
    note: request?.note ? String(request.note) : ''
  }));

const verdictLabel = (decision: Decision) => {
  if (!decision) return '';
  const operator = decision.source === 'operator';
  if (decision.verdict === 'approved') return operator ? 'Approved by operator' : 'Auto-approved';
  return operator ? 'Rejected by operator' : 'Auto-denied';
};

const Spark = ({ gradientId }: { gradientId: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gradientId} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#7dd3fc" />
        <stop offset="0.52" stopColor="#38bdf8" />
        <stop offset="1" stopColor="#6366f1" />
      </linearGradient>
    </defs>
    <path
      fill={`url(#${gradientId})`}
      d="M12 2.6l1.9 6.2a2 2 0 0 0 1.3 1.3l6.2 1.9-6.2 1.9a2 2 0 0 0-1.3 1.3L12 21.4l-1.9-6.2a2 2 0 0 0-1.3-1.3L2.6 12l6.2-1.9a2 2 0 0 0 1.3-1.3z"
    />
  </svg>
);

const Check = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4.5 12.5l5 5 10-11" />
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
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const Restart = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4.2v4.6h4.6" />
  </svg>
);

const AgentClearanceDeck = ({
  initialRequests = CLEARANCE_REQUESTS,
  autoPlay = true,
  speed = 1,
  cycle = true,
  pauseOnHover = true,
  theme = 'dark',
  onSequenceComplete,
  className = '',
  style
}: AgentClearanceDeckProps) => {
  const rawId = useId();
  const gradientId = `acd-spark-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const requests = useMemo(() => normalizeRequests(initialRequests), [initialRequests]);
  const signature = useMemo(() => requests.map(request => request.id).join('|'), [requests]);

  const [index, setIndex] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>('pending');
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [elapsed, setElapsed] = useState<number>(0);
  const [hovered, setHovered] = useState<boolean>(false);

  const elapsedRef = useRef(0);
  const settledRef = useRef(false);
  const completedRef = useRef(false);

  const request = requests[index];
  const pending = Math.max(0, requests.length - decisions.length);
  const approved = decisions.filter(decision => decision.verdict === 'approved').length;
  const rejected = decisions.length - approved;
  const decision = decisions[decisions.length - 1];

  const restart = useCallback(() => {
    elapsedRef.current = 0;
    settledRef.current = false;
    completedRef.current = false;
    setElapsed(0);
    setDecisions([]);
    setIndex(0);
    setPhase('pending');
  }, []);

  useEffect(() => {
    restart();
  }, [signature, restart]);

  useEffect(() => {
    elapsedRef.current = 0;
    settledRef.current = false;
    setElapsed(0);
  }, [index]);

  const settle = useCallback(
    (verdict: ClearanceVerdict, source: 'operator' | 'policy') => {
      if (settledRef.current || !request) return;
      settledRef.current = true;
      setDecisions(current => [
        ...current,
        { index: current.length, id: request.id, requester: request.requester, verdict, source, note: request.note }
      ]);
      setPhase('resolved');
    },
    [request]
  );

  useEffect(() => {
    if (phase !== 'pending' || !request) return undefined;
    if (pauseOnHover && hovered) return undefined;
    if (!autoPlay) return undefined;

    const pace = Math.max(0.1, Number(speed) || 1);
    const ttl = request.ttl;
    let frame: number;
    let last = performance.now();
    let paint = 0;

    const tick = (now: number) => {
      const delta = Math.min(0.2, (now - last) / 1000) * pace;
      last = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= ttl) {
        elapsedRef.current = ttl;
        setElapsed(ttl);
        settle(request.auto, 'policy');
        return;
      }

      if (now - paint > 80) {
        paint = now;
        setElapsed(elapsedRef.current);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, request, autoPlay, speed, hovered, pauseOnHover, settle]);

  useEffect(() => {
    if (phase !== 'resolved') return undefined;

    const timer = window.setTimeout(() => {
      if (index + 1 >= requests.length) {
        setPhase('done');
        return;
      }
      setIndex(index + 1);
      setPhase('pending');
    }, FLASH);

    return () => window.clearTimeout(timer);
  }, [phase, index, requests.length]);

  useEffect(() => {
    if (phase !== 'done' || completedRef.current) return undefined;
    completedRef.current = true;
    onSequenceComplete?.();

    if (!cycle) return undefined;

    const timer = window.setTimeout(() => restart(), HOLD);
    return () => window.clearTimeout(timer);
  }, [phase, cycle, restart, onSequenceComplete]);

  if (!requests.length || !request) return null;

  const remaining = clamp(1 - elapsed / request.ttl, 0, 1);
  const urgent = phase === 'pending' && remaining <= 0.22;
  const age = Math.max(0, Math.round(elapsed));
  const paused = phase === 'pending' && ((pauseOnHover && hovered) || !autoPlay);
  const tokens = THEMES[theme] || THEMES.dark;

  const stateFor = (item: number): SegmentState => {
    const resolved = decisions.find(entry => entry.index === item);
    if (resolved) return resolved.verdict;
    return item === index && phase !== 'done' ? 'active' : 'pending';
  };

  const announcement =
    phase === 'done'
      ? `Deck cleared. ${approved} approved, ${rejected} rejected.`
      : phase === 'resolved'
        ? `${request.requester} ${decision?.verdict ?? 'resolved'}. ${pending} pending.`
        : `${request.requester} requests clearance: ${request.verb} ${request.scope}. ${pending} pending.`;

  return (
    <section
      className={`w-full max-w-[470px] text-left text-[13px] leading-[1.4] text-[color:var(--acd-ink)] [-webkit-font-smoothing:antialiased] [-webkit-tap-highlight-color:transparent] ${className}`.trim()}
      data-theme={theme}
      data-state={phase}
      style={{ ...tokens, ...style } as CSSProperties}
      aria-label="Agent clearance deck"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{KEYFRAMES}</style>

      <div className="relative grid gap-3 rounded-[24px] border border-[var(--acd-line)] bg-[var(--acd-surface)] bg-[image:var(--acd-sheen)] p-4 shadow-[var(--acd-shadow)] max-[460px]:gap-2.5 max-[460px]:rounded-[20px] max-[460px]:p-[13px]">
        <header className="flex min-w-0 items-center gap-[9px]">
          <span
            className="inline-grid h-5 w-5 flex-none place-items-center drop-shadow-[0_0_9px_rgba(56,189,248,0.55)] [&>svg]:h-full [&>svg]:w-full"
            aria-hidden="true"
          >
            <Spark gradientId={gradientId} />
          </span>
          <h3 className="m-0 truncate text-[15px] font-semibold tracking-[-0.015em] max-[380px]:text-[13.5px]">
            Agent Clearance Deck
          </h3>
          <span
            className={`ml-auto inline-flex flex-none items-center gap-1.5 rounded-full border border-[var(--acd-line-strong)] bg-[color-mix(in_srgb,var(--acd-ink)_6%,transparent)] px-2.5 py-1 text-[10.5px] font-semibold tabular-nums tracking-[0.01em] whitespace-nowrap ${
              pending === 0 ? 'text-[color:var(--acd-muted)]' : 'text-[color:var(--acd-ink)]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                pending === 0
                  ? 'bg-[var(--acd-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--acd-ok)_20%,transparent)]'
                  : 'bg-[var(--acd-warn)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--acd-warn)_20%,transparent)] motion-safe:animate-[acd-pulse_2.4s_ease-in-out_infinite]'
              }`}
              aria-hidden="true"
            />
            {pending} pending
          </span>
        </header>

        {phase === 'done' ? (
          <div className="grid min-h-[186px] place-content-center justify-items-center gap-[9px] rounded-[18px] border border-[var(--acd-line)] bg-[var(--acd-panel)] bg-[image:var(--acd-panel-sheen)] px-4 py-[18px] text-center motion-safe:animate-[acd-in_360ms_cubic-bezier(0.22,1,0.36,1)_both] max-[460px]:min-h-[176px] max-[460px]:rounded-2xl max-[460px]:p-3">
            <span
              className="relative mb-0.5 grid h-[42px] w-[42px] place-items-center rounded-[14px] border border-[color:color-mix(in_srgb,var(--acd-ok)_34%,transparent)] bg-[color:color-mix(in_srgb,var(--acd-ok)_12%,transparent)] text-[color:var(--acd-ok)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--acd-ok)_8%,transparent),0_16px_30px_-20px_color-mix(in_srgb,var(--acd-ok)_70%,transparent)] [&>svg]:h-5 [&>svg]:w-5"
              aria-hidden="true"
            >
              <Check />
              <span className="absolute -top-[5px] -right-[5px] h-3.5 w-3.5 drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]">
                <Spark gradientId={`${gradientId}-zero`} />
              </span>
            </span>
            <p className="m-0 text-[14.5px] font-semibold tracking-[-0.012em]">Inbox zero · All caught up!</p>
            <p className="m-0 text-[11.5px] tabular-nums text-[color:var(--acd-muted)] [&>b]:font-semibold [&>b]:text-[color:var(--acd-ink)]">
              <b>{approved}</b> approved · <b>{rejected}</b> rejected
            </p>
            <button
              type="button"
              className="mt-[3px] inline-flex items-center gap-1.5 rounded-full border border-[var(--acd-line-strong)] bg-[color-mix(in_srgb,var(--acd-ink)_6%,transparent)] px-3.5 py-[7px] text-xs font-semibold transition-[background-color,border-color,transform] duration-150 enabled:hover:bg-[color-mix(in_srgb,var(--acd-ink)_10%,transparent)] enabled:hover:border-[color:color-mix(in_srgb,var(--acd-ink)_26%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acd-accent)] active:scale-[0.97] [&>svg]:h-3 [&>svg]:w-3 [&>svg]:stroke-[2.2]"
              onClick={restart}
            >
              <Restart />
              Reset deck
            </button>
          </div>
        ) : (
          <div
            className={`relative grid min-h-[186px] gap-3 overflow-hidden rounded-[18px] border bg-[var(--acd-panel)] bg-[image:var(--acd-panel-sheen)] p-3.5 transition-[border-color,background-color] duration-300 max-[460px]:min-h-[176px] max-[460px]:rounded-2xl max-[460px]:p-3 ${
              PANEL_TONE[request.risk] || PANEL_TONE.low
            }`}
            data-risk={request.risk}
          >
            <div
              className="grid gap-3 motion-safe:animate-[acd-in_320ms_cubic-bezier(0.22,1,0.36,1)_both]"
              key={request.id}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[color:var(--acd-ink)]">
                  {request.requester}
                </span>
                <span
                  className={`ml-auto inline-flex flex-none items-center gap-[5px] rounded-full border px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.01em] whitespace-nowrap ${
                    RISK_TONE[request.risk] || RISK_TONE.low
                  }`}
                >
                  <span className="h-[5px] w-[5px] rounded-full bg-current opacity-85" aria-hidden="true" />
                  {RISK_LABEL[request.risk]}
                </span>
              </div>

              <p className="m-0 text-base leading-[1.45] font-normal tracking-[-0.012em] break-words max-[460px]:text-[15px]">
                <span className="font-semibold">{request.verb}</span>{' '}
                <code className="rounded-md border border-[var(--acd-line-strong)] bg-[color:color-mix(in_srgb,var(--acd-ink)_8%,transparent)] px-1.5 py-px font-mono text-[12.5px] font-medium tracking-[-0.01em] whitespace-nowrap text-[color:color-mix(in_srgb,var(--acd-ink)_88%,transparent)] max-[460px]:text-[11.5px]">
                  {request.scope}
                </code>
                {request.tail ? <span className="text-[color:var(--acd-muted)]"> {request.tail}</span> : null}
              </p>

              <div className="relative h-0.5 overflow-hidden rounded-full bg-[var(--acd-line)]" aria-hidden="true">
                <span
                  className={`block h-full rounded-[inherit] transition-[width] duration-[120ms] ease-linear motion-reduce:transition-none ${
                    paused ? 'opacity-45' : ''
                  } ${urgent ? 'motion-safe:animate-[acd-pulse_640ms_ease-in-out_infinite]' : ''} ${
                    TIMER_TONE[request.risk] || TIMER_TONE.low
                  }`}
                  style={{ width: `${remaining * 100}%` }}
                />
              </div>

              <div className="flex min-w-0 items-center gap-2 border-t border-[var(--acd-line)] pt-[11px]">
                {phase === 'resolved' && decision ? (
                  <span
                    className={`flex-1 truncate text-[11.5px] font-semibold motion-safe:animate-[acd-in_220ms_cubic-bezier(0.22,1,0.36,1)_both] ${
                      VERDICT_TONE[decision.verdict] || VERDICT_TONE.approved
                    }`}
                  >
                    {verdictLabel(decision)}
                    {decision.note ? ` · ${decision.note}` : ''}
                  </span>
                ) : (
                  <span className="flex-1 truncate text-[11.5px] tabular-nums text-[color:var(--acd-muted)]">
                    {age}s ago
                  </span>
                )}

                <button
                  type="button"
                  className="inline-flex flex-none items-center gap-1.5 rounded-[10px] border border-transparent bg-transparent px-2.5 py-2 text-[12.5px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[color:var(--acd-ink)] transition-[background-color,border-color,transform,opacity] duration-150 enabled:hover:bg-[color-mix(in_srgb,var(--acd-ink)_7%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acd-accent)] active:scale-[0.97] disabled:cursor-default disabled:opacity-45 [&>svg]:h-[13px] [&>svg]:w-[13px] [&>svg]:stroke-[2.4]"
                  onClick={() => settle('rejected', 'operator')}
                  disabled={phase !== 'pending'}
                  aria-label={`Reject ${request.scope} for ${request.requester}`}
                >
                  <Cross />
                  Reject
                </button>
                <button
                  type="button"
                  className="inline-flex flex-none items-center gap-1.5 rounded-full border border-transparent bg-[var(--acd-approve-bg)] px-4 py-2 pl-[13px] text-[12.5px] font-semibold tracking-[-0.01em] whitespace-nowrap text-[var(--acd-approve-ink)] shadow-[0_8px_20px_-12px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[background-color,border-color,transform,opacity] duration-150 enabled:hover:bg-[var(--acd-approve-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acd-accent)] active:scale-[0.97] disabled:cursor-default disabled:opacity-45 [&>svg]:h-[13px] [&>svg]:w-[13px] [&>svg]:stroke-[2.4]"
                  onClick={() => settle('approved', 'operator')}
                  disabled={phase !== 'pending'}
                  aria-label={`Approve ${request.scope} for ${request.requester}`}
                >
                  <Check />
                  Approve
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="flex items-center gap-3 px-0.5">
          <ol className="m-0 flex min-w-0 flex-1 list-none items-center gap-[5px] p-0" aria-label="Clearance decisions">
            {requests.map((item, itemIndex) => {
              const state = stateFor(itemIndex);
              const entry = decisions.find(current => current.index === itemIndex);
              const label = entry
                ? `${item.requester} · ${entry.verdict} by ${entry.source === 'operator' ? 'operator' : 'policy'}`
                : `${item.requester} · ${state}`;

              return (
                <li
                  key={item.id}
                  data-state={state}
                  aria-label={label}
                  title={label}
                  className={`h-1.5 w-1.5 flex-none rounded-full bg-[color-mix(in_srgb,var(--acd-ink)_16%,transparent)] transition-[width,background-color,box-shadow] duration-300 ${
                    SEGMENT_TONE[state] || SEGMENT_TONE.pending
                  }`}
                />
              );
            })}
          </ol>
          <span className="flex-none text-[11.5px] tabular-nums whitespace-nowrap text-[color:var(--acd-muted)]">
            <b className="font-semibold text-[color:var(--acd-ink)]">{decisions.length}</b>/{requests.length} resolved
          </span>
        </footer>

        <span
          className="absolute -m-px h-px w-px overflow-hidden border-0 p-0 whitespace-nowrap [clip:rect(0_0_0_0)] [clip-path:inset(50%)]"
          role="status"
          aria-live="polite"
        >
          {announcement}
        </span>
      </div>
    </section>
  );
};

export default AgentClearanceDeck;
