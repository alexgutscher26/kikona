'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import './AgentPipeline.css';

export interface AgentPipelineAgent {
  name: string;
  role?: string;
  activity?: string;
  handoff?: string;
  duration?: number;
  colors?: string[];
  events?: string[];
}

export interface AgentPipelineFailure {
  activity: string;
  events: string[];
}

export interface AgentPipelineProps {
  preset?: string;
  flow?: 'success' | 'error';
  cyclePresets?: boolean;
  cycleFlows?: boolean;
  taskTitle?: string;
  runId?: string;
  agents?: AgentPipelineAgent[];
  autoPlay?: boolean;
  speed?: number;
  travelDuration?: number;
  pauseOnHover?: boolean;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

type ResolvedAgent = {
  name: string;
  role: string;
  activity: string;
  handoff: string;
  duration: number;
  colors: [string, string];
  events: string[];
};

type Preset = {
  taskTitle: string;
  runId: string;
  outcome: string;
  agents: AgentPipelineAgent[];
  failure: AgentPipelineFailure;
};

type EventTone = 'system' | 'agent' | 'handoff' | 'error';

type PipelineEvent = {
  id: string;
  at: number;
  tone: EventTone;
  text: string;
};

const HOLD = 1.6;

const PALETTE: ReadonlyArray<readonly [string, string]> = [
  ['#c084fc', '#7c3aed'],
  ['#fb923c', '#e11d48'],
  ['#7dd3fc', '#4f46e5'],
  ['#fda4af', '#a21caf']
];

const PRESETS: Record<string, Preset> = {
  incident: {
    taskTitle: 'INC-4821 · checkout latency spike',
    runId: 'sp_7f3a',
    outcome: 'Canary healthy · monitoring for 30m',
    agents: [
      {
        name: 'Sentinel',
        role: 'Detector',
        activity: 'Triaging telemetry anomalies',
        handoff: 'db pool starvation on checkout-api',
        duration: 3,
        events: [
          'Ingesting Datadog alerts (us-east-1)',
          'Isolating affected pods: checkout-*',
          'Flagging db pool starvation'
        ]
      },
      {
        name: 'Trace',
        role: 'Analyst',
        activity: 'Inspecting transaction traces',
        handoff: '112 slow spans traced to one pool',
        duration: 3.2,
        events: [
          'Pulling 12,480 spans from checkout-api',
          'Root cause: pool exhausted at 14:03',
          'Confidence 0.92 · escalating to patch'
        ]
      },
      {
        name: 'Patcher',
        role: 'Engineer',
        activity: 'Drafting the pool-size fix',
        handoff: 'fix ready on fix/db-pool-limit',
        duration: 3.4,
        events: ['Opening branch fix/db-pool-limit', 'Bumping max_connections 50 → 200', 'Unit + load tests green']
      },
      {
        name: 'Gatekeeper',
        role: 'Approver',
        activity: 'Reviewing change request',
        duration: 3,
        events: ['Policy check: no schema migration', 'Awaiting approver signature', 'Approved · deploying to canary']
      }
    ],
    failure: {
      activity: 'Rejected: change window closed',
      events: ['Policy gate: change window closed (UTC)', 'Approval rejected · paging on-call reviewer']
    }
  },
  codereview: {
    taskTitle: 'PR #2841 · agent retry backoff',
    runId: 'sp_91bd',
    outcome: 'Merged · merge queue drained',
    agents: [
      {
        name: 'Reader',
        role: 'Indexer',
        activity: 'Mapping the changed surface',
        handoff: 'three entry points to review',
        duration: 2.8,
        events: ['Parsing 14 changed files', 'Building a call graph for retry.go', '3 entry points need review']
      },
      {
        name: 'Critic',
        role: 'Reviewer',
        activity: 'Checking retry semantics',
        handoff: 'unbounded retry on 5xx',
        duration: 3.2,
        events: ['Comparing backoff against the RFC draft', 'Found unbounded retry on 5xx', 'Severity: blocking']
      },
      {
        name: 'Scribe',
        role: 'Documenter',
        activity: 'Drafting review notes',
        handoff: 'capped backoff proposal attached',
        duration: 3,
        events: ['Summarising 3 findings', 'Adding reproduction steps', 'Suggesting capped exponential backoff']
      },
      {
        name: 'Maintainer',
        role: 'Approver',
        activity: 'Awaiting maintainer sign-off',
        duration: 2.9,
        events: ['CI: 128 tests passing', 'Merge queue position 2', 'Merged into main · 0ea9c1']
      }
    ],
    failure: {
      activity: 'Changes requested: retry cap missing',
      events: ['Review comment posted · blocking', 'Merge blocked until the retry cap lands']
    }
  }
};

const PRESET_NAMES = Object.keys(PRESETS);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const lower = (text: string) => (text ? text[0].toLowerCase() + text.slice(1) : '');

const normalizeAgents = (list: AgentPipelineAgent[]): ResolvedAgent[] =>
  list.map((agent, index) => {
    const palette = PALETTE[index % PALETTE.length];
    const colors =
      Array.isArray(agent?.colors) && agent.colors.length >= 2
        ? ([String(agent.colors[0]), String(agent.colors[1])] as [string, string])
        : ([...palette] as [string, string]);
    return {
      name: String(agent?.name ?? `Agent ${index + 1}`),
      role: String(agent?.role ?? 'Agent'),
      activity: String(agent?.activity ?? 'Working on the task'),
      handoff: String(agent?.handoff ?? 'context passed'),
      duration: Math.max(0.8, Number(agent?.duration) || 2.8),
      colors,
      events: (Array.isArray(agent?.events) ? agent.events : []).map(String)
    };
  });

const buildTimeline = (agents: ResolvedAgent[], travel: number) => {
  let cursor = 0;
  const slots = agents.map((agent, index) => {
    if (index > 0) cursor += travel;
    const start = cursor;
    cursor += agent.duration;
    return { start, end: cursor };
  });
  return { slots, total: cursor };
};

const buildEvents = (
  agents: ResolvedAgent[],
  slots: Array<{ start: number; end: number }>,
  flow: 'success' | 'error',
  failure: AgentPipelineFailure
): PipelineEvent[] => {
  if (!agents.length) return [];
  const list: PipelineEvent[] = [
    { id: 'start', at: 0.02, tone: 'system', text: `Run started · task assigned to ${agents[0].name}` }
  ];

  agents.forEach((agent, index) => {
    const slot = slots[index];
    const last = index === agents.length - 1;
    const failed = last && flow === 'error';
    const lines = failed ? failure.events : agent.events;

    lines.forEach((line, lineIndex) => {
      list.push({
        id: `${index}-${lineIndex}`,
        at: slot.start + ((lineIndex + 1) / (lines.length + 1)) * (slot.end - slot.start),
        tone: failed ? 'error' : 'agent',
        text: line
      });
    });

    if (!last) {
      const next = slots[index + 1];
      list.push({
        id: `handoff-${index}`,
        at: (slot.end + next.start) / 2,
        tone: 'handoff',
        text: `${agent.name} → ${agents[index + 1].name} · ${agent.handoff}`
      });
    }
  });

  return list;
};

const Spark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2.6l1.9 6.2a2 2 0 0 0 1.3 1.3l6.2 1.9-6.2 1.9a2 2 0 0 0-1.3 1.3L12 21.4l-1.9-6.2a2 2 0 0 0-1.3-1.3L2.6 12l6.2-1.9a2 2 0 0 0 1.3-1.3z" />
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

const Play = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.2a1 1 0 0 1 1.5-.87l9 6.8a1 1 0 0 1 0 1.74l-9 6.8A1 1 0 0 1 8 18.8z" />
  </svg>
);

const Pause = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6.5" y="4.5" width="4" height="15" rx="1.2" />
    <rect x="13.5" y="4.5" width="4" height="15" rx="1.2" />
  </svg>
);

const Restart = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4.2v4.6h4.6" />
  </svg>
);

const AgentPipeline = ({
  preset = 'incident',
  flow = 'success',
  cyclePresets = false,
  cycleFlows = true,
  taskTitle,
  runId,
  agents: customAgents,
  autoPlay = true,
  speed = 1,
  travelDuration = 0.7,
  pauseOnHover = true,
  theme = 'dark',
  className = '',
  style
}: AgentPipelineProps) => {
  const [presetKey, setPresetKey] = useState(PRESETS[preset] ? preset : 'incident');
  const [flowKey, setFlowKey] = useState<'success' | 'error'>(flow === 'error' ? 'error' : 'success');
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(Boolean(autoPlay));
  const [ended, setEnded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const elapsedRef = useRef(0);
  const paintRef = useRef(0);
  const logRef = useRef<HTMLOListElement | null>(null);

  const activePreset = PRESETS[presetKey] ?? PRESETS.incident;
  const usingCustom = Array.isArray(customAgents) && customAgents.length > 0;

  const agents = useMemo(
    () => normalizeAgents(usingCustom ? (customAgents as AgentPipelineAgent[]) : activePreset.agents),
    [usingCustom, customAgents, activePreset]
  );

  const failure = useMemo<AgentPipelineFailure>(
    () =>
      usingCustom
        ? { activity: 'Blocked by the approval gate', events: ['Approval gate rejected this handoff'] }
        : activePreset.failure,
    [usingCustom, activePreset]
  );

  const { slots, total } = useMemo(
    () => buildTimeline(agents, Math.max(0, Number(travelDuration) || 0)),
    [agents, travelDuration]
  );

  const events = useMemo(() => buildEvents(agents, slots, flowKey, failure), [agents, slots, flowKey, failure]);

  useEffect(() => {
    if (PRESETS[preset]) setPresetKey(preset);
  }, [preset]);

  useEffect(() => {
    setFlowKey(flow === 'error' ? 'error' : 'success');
  }, [flow]);

  useEffect(() => {
    elapsedRef.current = 0;
    setElapsed(0);
    setEnded(false);
  }, [presetKey, flowKey, agents]);

  const restart = useCallback(() => {
    elapsedRef.current = 0;
    setElapsed(0);
    setEnded(false);
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || ended) return undefined;
    if (pauseOnHover && hovered) return undefined;

    let frame = 0;
    let last = performance.now();
    const pace = Math.max(0.1, Number(speed) || 1);

    const tick = (now: number) => {
      const delta = Math.min(0.25, (now - last) / 1000) * pace;
      last = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= total) {
        elapsedRef.current = total;
        setElapsed(total);
        setEnded(true);
        setPlaying(false);
        return;
      }

      if (now - paintRef.current > 64) {
        paintRef.current = now;
        setElapsed(elapsedRef.current);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, ended, hovered, pauseOnHover, speed, total]);

  useEffect(() => {
    if (!ended) return undefined;

    const timer = window.setTimeout(() => {
      if (cyclePresets || cycleFlows) {
        if (cycleFlows) setFlowKey(current => (current === 'success' ? 'error' : 'success'));
        if (cyclePresets) {
          setPresetKey(current => PRESET_NAMES[(PRESET_NAMES.indexOf(current) + 1) % PRESET_NAMES.length]);
        }
        setPlaying(true);
        return;
      }
      restart();
    }, HOLD * 1000);

    return () => window.clearTimeout(timer);
  }, [ended, cyclePresets, cycleFlows, restart]);

  const visibleEvents = events.filter(event => event.at <= elapsed + 0.001);
  const eventCountRef = useRef(0);

  useEffect(() => {
    if (visibleEvents.length === eventCountRef.current) return;
    eventCountRef.current = visibleEvents.length;
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [visibleEvents]);

  if (!agents.length) return null;

  const progress = total > 0 ? clamp(elapsed / total, 0, 1) : 0;
  const activeIndex = slots.reduce((active, slot, index) => (elapsed + 1e-6 >= slot.start ? index : active), 0);
  const currentAgent = agents[activeIndex] ?? agents[0];
  const blocked = ended && flowKey === 'error';
  const finished = ended && !blocked;
  const finalAgent = agents[agents.length - 1];

  const statusAgent = ended ? finalAgent : currentAgent;
  const statusTone = blocked ? 'danger' : ended || playing ? 'ok' : elapsed > 0 ? 'muted' : 'idle';
  const statusLabel = blocked ? 'Blocked' : ended ? 'Complete' : playing ? 'Active' : elapsed > 0 ? 'Paused' : 'Idle';
  const statusText = blocked
    ? failure.activity
    : finished
      ? activePreset.outcome
      : playing || elapsed > 0
        ? currentAgent.activity
        : `Ready to route the task through ${agents.length} agents`;

  const pillTone = blocked ? 'danger' : ended ? 'ok' : playing ? 'ok' : 'muted';
  const stateFor = (index: number) => {
    if (blocked && index === agents.length - 1) return 'blocked';
    if (elapsed >= slots[index].end) return 'done';
    if (index === activeIndex) return 'active';
    return 'idle';
  };

  return (
    <section
      className={`agent-pipeline ${className}`.trim()}
      data-theme={theme}
      data-status={blocked ? 'blocked' : finished ? 'complete' : playing ? 'running' : 'paused'}
      style={style}
      aria-label="Multi-agent pipeline"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="agent-pipeline__card">
        <header className="agent-pipeline__head">
          <div className="agent-pipeline__brand">
            <span className="agent-pipeline__mark" aria-hidden="true">
              <Spark />
            </span>
            <h3 className="agent-pipeline__title">Agent Pipeline</h3>
          </div>
          <div className="agent-pipeline__meta">
            <span className="agent-pipeline__time" aria-hidden="true">
              {elapsed.toFixed(1)}s
            </span>
            <span className="agent-pipeline__pill" data-tone={pillTone}>
              {statusLabel}
            </span>
          </div>
        </header>

        <div className="agent-pipeline__task">
          <span className="agent-pipeline__task-title">{taskTitle ?? activePreset.taskTitle}</span>
          <code className="agent-pipeline__run-id">{runId ?? activePreset.runId}</code>
        </div>

        <div className="agent-pipeline__rail-wrap">
          <ol className="agent-pipeline__rail" style={{ '--ap-count': agents.length } as CSSProperties}>
            {agents.map((agent, index) => {
              const state = stateFor(index);
              const linkFill =
                index < agents.length - 1 ? clamp(progress * Math.max(1, agents.length - 1) - index, 0, 1) : 0;

              return (
                <li
                  className="agent-pipeline__agent"
                  key={`${agent.name}-${index}`}
                  data-state={state}
                  style={{ '--ap-a': agent.colors[0], '--ap-b': agent.colors[1] } as CSSProperties}
                >
                  {index < agents.length - 1 ? (
                    <span className="agent-pipeline__link" aria-hidden="true">
                      <span style={{ transform: `scaleX(${linkFill})` }} />
                    </span>
                  ) : null}

                  <span className="agent-pipeline__avatar">
                    <span className="agent-pipeline__blob" aria-hidden="true" />
                    <span className="agent-pipeline__gloss" aria-hidden="true" />
                    {state === 'done' ? (
                      <span className="agent-pipeline__badge" data-kind="done" aria-hidden="true">
                        <Check />
                      </span>
                    ) : null}
                    {state === 'active' ? (
                      <span className="agent-pipeline__badge" data-kind="active" aria-hidden="true" />
                    ) : null}
                    {state === 'blocked' ? (
                      <span className="agent-pipeline__badge" data-kind="blocked" aria-hidden="true">
                        <Cross />
                      </span>
                    ) : null}
                  </span>

                  <span className="agent-pipeline__agent-meta">
                    <span className="agent-pipeline__agent-name">{agent.name}</span>
                    <span className="agent-pipeline__agent-role">{agent.role}</span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div
            className="agent-pipeline__progress"
            role="progressbar"
            aria-label="Pipeline progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <span className="agent-pipeline__progress-fill" style={{ width: `${progress * 100}%` }} />
            <span className="agent-pipeline__progress-knob" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>

        <div className="agent-pipeline__status" data-state={blocked ? 'blocked' : 'active'}>
          <span
            className="agent-pipeline__status-avatar"
            aria-hidden="true"
            style={{ '--ap-a': statusAgent.colors[0], '--ap-b': statusAgent.colors[1] } as CSSProperties}
          >
            <span className="agent-pipeline__blob" />
          </span>
          <div className="agent-pipeline__status-body">
            <div className="agent-pipeline__status-head">
              <span className="agent-pipeline__status-name">{statusAgent.name}</span>
              <span className="agent-pipeline__chip" data-tone={statusTone}>
                {statusLabel}
              </span>
            </div>
            <p className="agent-pipeline__status-text">{statusText}</p>
          </div>
        </div>

        <section className="agent-pipeline__log" aria-label="Activity log">
          <header className="agent-pipeline__log-head">
            <h4 className="agent-pipeline__log-title">Activity Log</h4>
            <span className="agent-pipeline__log-count">
              <b>{visibleEvents.length}</b> events
            </span>
          </header>
          <ol className="agent-pipeline__log-list" ref={logRef} aria-live="polite" aria-relevant="additions">
            {visibleEvents.length === 0 ? (
              <li className="agent-pipeline__log-empty">Listening for pipeline events…</li>
            ) : (
              visibleEvents.map(event => (
                <li className="agent-pipeline__log-row" key={event.id} data-tone={event.tone}>
                  <span className="agent-pipeline__log-time">{event.at.toFixed(1)}s</span>
                  <span className="agent-pipeline__log-dot" aria-hidden="true" />
                  <span className="agent-pipeline__log-text">{event.text}</span>
                </li>
              ))
            )}
          </ol>
        </section>

        <footer className="agent-pipeline__footer">
          <div className="agent-pipeline__controls">
            <button
              type="button"
              className="agent-pipeline__button"
              aria-label={ended ? 'Replay run' : playing ? 'Pause run' : 'Play run'}
              onClick={() => (ended ? restart() : setPlaying(value => !value))}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button type="button" className="agent-pipeline__button" aria-label="Restart run" onClick={restart}>
              <Restart />
            </button>
          </div>
          <p className="agent-pipeline__footnote">
            {blocked
              ? 'Run blocked · awaiting a human reviewer'
              : finished
                ? 'Run complete · all handoffs delivered'
                : playing
                  ? `${currentAgent.name} · ${lower(currentAgent.activity)}`
                  : elapsed > 0
                    ? 'Paused · press play to resume'
                    : 'Ready to route task through agents'}
          </p>
          <span className="agent-pipeline__count">{agents.length} agents</span>
        </footer>
      </div>
    </section>
  );
};

export default AgentPipeline;
