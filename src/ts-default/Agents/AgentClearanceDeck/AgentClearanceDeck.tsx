'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import './AgentClearanceDeck.css';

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

const RISK_LABEL: Record<ClearanceRisk, string> = {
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

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('pending');
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [hovered, setHovered] = useState(false);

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
      className={`agent-clearance-deck ${className}`.trim()}
      data-theme={theme}
      data-state={phase}
      style={style}
      aria-label="Agent clearance deck"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="agent-clearance-deck__card">
        <header className="agent-clearance-deck__head">
          <span className="agent-clearance-deck__mark" aria-hidden="true">
            <Spark gradientId={gradientId} />
          </span>
          <h3 className="agent-clearance-deck__title">Agent Clearance Deck</h3>
          <span className="agent-clearance-deck__pill" data-tone={pending === 0 ? 'idle' : 'pending'}>
            <span className="agent-clearance-deck__pill-dot" aria-hidden="true" />
            {pending} pending
          </span>
        </header>

        {phase === 'done' ? (
          <div className="agent-clearance-deck__zero">
            <span className="agent-clearance-deck__zero-icon" aria-hidden="true">
              <Check />
              <span className="agent-clearance-deck__zero-spark">
                <Spark gradientId={`${gradientId}-zero`} />
              </span>
            </span>
            <p className="agent-clearance-deck__zero-title">Inbox zero · All caught up!</p>
            <p className="agent-clearance-deck__zero-stats">
              <b>{approved}</b> approved · <b>{rejected}</b> rejected
            </p>
            <button type="button" className="agent-clearance-deck__reset" onClick={restart}>
              <Restart />
              Reset deck
            </button>
          </div>
        ) : (
          <div className="agent-clearance-deck__panel" data-risk={request.risk}>
            <div className="agent-clearance-deck__request" key={request.id}>
              <div className="agent-clearance-deck__row">
                <span className="agent-clearance-deck__requester">{request.requester}</span>
                <span className="agent-clearance-deck__risk" data-risk={request.risk}>
                  {RISK_LABEL[request.risk]}
                </span>
              </div>

              <p className="agent-clearance-deck__ask">
                <span className="agent-clearance-deck__verb">{request.verb}</span>{' '}
                <code className="agent-clearance-deck__scope">{request.scope}</code>
                {request.tail ? <span className="agent-clearance-deck__tail"> {request.tail}</span> : null}
              </p>

              <div
                className="agent-clearance-deck__timer"
                data-risk={request.risk}
                data-paused={paused ? 'true' : 'false'}
                data-urgent={urgent ? 'true' : 'false'}
                aria-hidden="true"
              >
                <span style={{ width: `${remaining * 100}%` }} />
              </div>

              <div className="agent-clearance-deck__actions">
                {phase === 'resolved' && decision ? (
                  <span className="agent-clearance-deck__verdict" data-verdict={decision.verdict}>
                    {verdictLabel(decision)}
                    {decision.note ? ` · ${decision.note}` : ''}
                  </span>
                ) : (
                  <span className="agent-clearance-deck__age">{age}s ago</span>
                )}

                <button
                  type="button"
                  className="agent-clearance-deck__btn agent-clearance-deck__btn--reject"
                  onClick={() => settle('rejected', 'operator')}
                  disabled={phase !== 'pending'}
                  aria-label={`Reject ${request.scope} for ${request.requester}`}
                >
                  <Cross />
                  Reject
                </button>
                <button
                  type="button"
                  className="agent-clearance-deck__btn agent-clearance-deck__btn--approve"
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

        <footer className="agent-clearance-deck__foot">
          <ol className="agent-clearance-deck__segs" aria-label="Clearance decisions">
            {requests.map((item, itemIndex) => {
              const state = stateFor(itemIndex);
              const entry = decisions.find(current => current.index === itemIndex);
              const label = entry
                ? `${item.requester} · ${entry.verdict} by ${entry.source === 'operator' ? 'operator' : 'policy'}`
                : `${item.requester} · ${state}`;

              return <li key={item.id} data-state={state} aria-label={label} title={label} />;
            })}
          </ol>
          <span className="agent-clearance-deck__resolved">
            <b>{decisions.length}</b>/{requests.length} resolved
          </span>
        </footer>

        <span className="agent-clearance-deck__sr" role="status" aria-live="polite">
          {announcement}
        </span>
      </div>
    </section>
  );
};

export default AgentClearanceDeck;
