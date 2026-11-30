'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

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

type ToneStyle = {
  border: string;
  background: string;
  color: string;
  ring: string;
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

const THEMES = {
  dark: {
    '--ap-surface': '#0c0c0f',
    '--ap-sheen': 'radial-gradient(130% 100% at 0% 0%, rgba(139, 92, 246, 0.16), transparent 58%)',
    '--ap-panel': '#111115',
    '--ap-panel-2': '#17171c',
    '--ap-tile': '#1a1a20',
    '--ap-track': 'rgba(255, 255, 255, 0.07)',
    '--ap-line': 'rgba(255, 255, 255, 0.08)',
    '--ap-line-strong': 'rgba(255, 255, 255, 0.15)',
    '--ap-ink': '#f4f4f6',
    '--ap-muted': 'rgba(244, 244, 246, 0.56)',
    '--ap-faint': 'rgba(244, 244, 246, 0.34)',
    '--ap-accent': '#a78bfa',
    '--ap-ok': '#34d399',
    '--ap-danger': '#fb7185',
    '--ap-shadow': '0 30px 70px -36px rgba(0, 0, 0, 0.9)'
  },
  light: {
    '--ap-surface': '#ffffff',
    '--ap-sheen': 'radial-gradient(130% 100% at 0% 0%, rgba(139, 92, 246, 0.12), transparent 58%)',
    '--ap-panel': '#f7f6fb',
    '--ap-panel-2': '#f3f1fa',
    '--ap-tile': '#ffffff',
    '--ap-track': 'rgba(24, 24, 27, 0.07)',
    '--ap-line': 'rgba(24, 24, 27, 0.09)',
    '--ap-line-strong': 'rgba(24, 24, 27, 0.16)',
    '--ap-ink': '#18181b',
    '--ap-muted': 'rgba(24, 24, 27, 0.58)',
    '--ap-faint': 'rgba(24, 24, 27, 0.36)',
    '--ap-accent': '#7c3aed',
    '--ap-ok': '#059669',
    '--ap-danger': '#be123c',
    '--ap-shadow': '0 26px 60px -34px rgba(24, 24, 27, 0.35)'
  }
};

const TONES: Record<'ok' | 'danger' | 'accent' | 'muted', ToneStyle> = {
  ok: {
    border: 'color-mix(in srgb, var(--ap-ok) 30%, transparent)',
    background: 'color-mix(in srgb, var(--ap-ok) 13%, transparent)',
    color: 'color-mix(in srgb, var(--ap-ok) 78%, var(--ap-ink))',
    ring: '0 0 0 3px color-mix(in srgb, var(--ap-ok) 20%, transparent)'
  },
  danger: {
    border: 'color-mix(in srgb, var(--ap-danger) 34%, transparent)',
    background: 'color-mix(in srgb, var(--ap-danger) 15%, transparent)',
    color: 'color-mix(in srgb, var(--ap-danger) 82%, var(--ap-ink))',
    ring: '0 0 0 3px color-mix(in srgb, var(--ap-danger) 20%, transparent)'
  },
  accent: {
    border: 'color-mix(in srgb, var(--ap-accent) 32%, transparent)',
    background: 'color-mix(in srgb, var(--ap-accent) 12%, transparent)',
    color: 'color-mix(in srgb, var(--ap-accent) 76%, var(--ap-ink))',
    ring: '0 0 0 3px color-mix(in srgb, var(--ap-accent) 18%, transparent)'
  },
  muted: {
    border: 'var(--ap-line-strong)',
    background: 'color-mix(in srgb, var(--ap-ink) 6%, transparent)',
    color: 'var(--ap-muted)',
    ring: 'none'
  }
};

const KEYFRAMES = `@keyframes ap-breathe { 0%, 100% { transform: scale(1) rotate(0deg) } 50% { transform: scale(1.07) rotate(-4deg) } }
@keyframes ap-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }
@keyframes ap-log-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: translateY(0) } }`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const lower = (text: string) => (text ? text[0].toLowerCase() + text.slice(1) : '');

const normalizeAgents = (list: AgentPipelineAgent[]): ResolvedAgent[] =>
  list.map((agent, index) => {
    const palette = PALETTE[index % PALETTE.length];
    const colors: [string, string] =
      Array.isArray(agent?.colors) && agent.colors.length >= 2
        ? [String(agent.colors[0]), String(agent.colors[1])]
        : [palette[0], palette[1]];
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

const AVATAR_STATE: Record<string, string> = {
  active:
    'border-[color:color-mix(in_srgb,var(--ap-a)_52%,transparent)] shadow-[0_0_0_1px_color-mix(in_srgb,var(--ap-a)_34%,transparent),0_14px_26px_-14px_var(--ap-a)] -translate-y-px',
  done: 'border-[color:color-mix(in_srgb,var(--ap-ok)_32%,var(--ap-line))]',
  blocked:
    'border-[color:color-mix(in_srgb,var(--ap-danger)_46%,transparent)] shadow-[0_0_0_1px_color-mix(in_srgb,var(--ap-danger)_26%,transparent)]',
  idle: 'border-[var(--ap-line)]'
};

const BLOB_STATE: Record<string, string> = {
  active: 'motion-safe:animate-[ap-breathe_2.8s_ease-in-out_infinite]',
  idle: 'opacity-85 [filter:saturate(0.35)_brightness(0.78)]',
  blocked: '[filter:grayscale(0.9)_brightness(0.72)]',
  done: ''
};

const LOG_TONE: Record<string, string> = {
  agent: 'text-[color:var(--ap-muted)]',
  handoff: 'text-[color:var(--ap-ink)]',
  error: 'text-[color:color-mix(in_srgb,var(--ap-danger)_78%,var(--ap-ink))]',
  system: 'text-[color:var(--ap-muted)]'
};

const LOG_DOT: Record<string, string> = {
  agent: 'bg-[var(--ap-accent)]',
  handoff: 'bg-[#22d3ee]',
  error: 'bg-[var(--ap-danger)]',
  system: 'bg-[var(--ap-faint)]'
};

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
  const statusLabel = blocked ? 'Blocked' : ended ? 'Complete' : playing ? 'Active' : elapsed > 0 ? 'Paused' : 'Idle';
  const statusTone = blocked ? 'danger' : ended || playing ? 'ok' : 'accent';
  const statusText = blocked
    ? failure.activity
    : finished
      ? activePreset.outcome
      : playing || elapsed > 0
        ? currentAgent.activity
        : `Ready to route the task through ${agents.length} agents`;

  const pillTone = blocked ? 'danger' : ended || playing ? 'ok' : 'muted';
  const tokens = THEMES[theme] || THEMES.dark;

  const stateFor = (index: number) => {
    if (blocked && index === agents.length - 1) return 'blocked';
    if (elapsed >= slots[index].end) return 'done';
    if (index === activeIndex) return 'active';
    return 'idle';
  };

  const chip = (tone: keyof typeof TONES, label: string, size: 'sm' | 'lg' = 'sm') => (
    <span
      className={`inline-flex flex-none items-center gap-[5px] rounded-full border font-semibold whitespace-nowrap transition-colors ${
        size === 'sm' ? 'px-1.5 py-0.5 text-[10.5px]' : 'px-2.5 py-1 text-[11px]'
      }`}
      data-tone={tone}
      style={TONES[tone] || TONES.accent}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: 'currentColor', boxShadow: TONES[tone]?.ring }}
        aria-hidden="true"
      />
      {label}
    </span>
  );

  return (
    <section
      className={`w-full max-w-[520px] text-left text-[13px] leading-[1.4] text-[color:var(--ap-ink)] [-webkit-tap-highlight-color:transparent] ${className}`.trim()}
      data-theme={theme}
      data-status={blocked ? 'blocked' : finished ? 'complete' : playing ? 'running' : 'paused'}
      style={{ ...tokens, ...style }}
      aria-label="Multi-agent pipeline"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{KEYFRAMES}</style>

      <div className="relative flex flex-col gap-[11px] rounded-[24px] border border-[var(--ap-line)] bg-[var(--ap-surface)] bg-[image:var(--ap-sheen)] p-4 shadow-[var(--ap-shadow)] max-[460px]:gap-2.5 max-[460px]:rounded-[20px] max-[460px]:p-[13px]">
        <header className="flex items-center gap-2.5">
          <div className="flex min-w-0 items-center gap-[9px]">
            <span
              className="inline-grid h-6 w-6 flex-none place-items-center rounded-[8px] bg-[linear-gradient(145deg,#a78bfa,#6d28d9)] text-white shadow-[0_8px_18px_-10px_rgba(167,139,250,0.95),inset_0_1px_0_rgba(255,255,255,0.35)] [&>svg]:h-[13px] [&>svg]:w-[13px]"
              aria-hidden="true"
            >
              <Spark />
            </span>
            <h3 className="m-0 text-[15px] font-semibold tracking-[-0.015em] whitespace-nowrap">Agent Pipeline</h3>
          </div>
          <div className="ml-auto flex flex-none items-center gap-[9px]">
            <span className="font-mono text-[11.5px] tabular-nums text-[color:var(--ap-muted)]" aria-hidden="true">
              {elapsed.toFixed(1)}s
            </span>
            {chip(pillTone, statusLabel, 'lg')}
          </div>
        </header>

        <div className="flex min-w-0 items-center gap-2 px-0.5">
          <span className="truncate text-xs font-medium text-[color:var(--ap-ink)]">
            {taskTitle ?? activePreset.taskTitle}
          </span>
          <code className="ml-auto flex-none rounded-md border border-[var(--ap-line)] bg-[var(--ap-panel)] px-1.5 py-0.5 font-mono text-[10.5px] tracking-[0.02em] text-[color:var(--ap-muted)] max-[360px]:hidden">
            {runId ?? activePreset.runId}
          </code>
        </div>

        <div className="grid gap-[13px] rounded-[18px] border border-[var(--ap-line)] bg-[var(--ap-panel)] px-3 pt-3.5 pb-[13px]">
          <ol
            className="m-0 grid list-none gap-1.5 p-0"
            style={{ gridTemplateColumns: `repeat(${agents.length}, minmax(0, 1fr))` }}
          >
            {agents.map((agent, index) => {
              const state = stateFor(index);
              const linkFill =
                index < agents.length - 1 ? clamp(progress * Math.max(1, agents.length - 1) - index, 0, 1) : 0;

              return (
                <li
                  className="relative flex min-w-0 flex-col items-center gap-2 pt-0.5"
                  key={`${agent.name}-${index}`}
                  data-state={state}
                  style={{ '--ap-a': agent.colors[0], '--ap-b': agent.colors[1] } as CSSProperties}
                >
                  {index < agents.length - 1 ? (
                    <span
                      className="absolute top-[31px] right-[calc(-50%+33px)] left-[calc(50%+33px)] h-0.5 overflow-hidden rounded-sm bg-[var(--ap-line)] max-[460px]:top-[27px] max-[460px]:right-[calc(-50%+29px)] max-[460px]:left-[calc(50%+29px)]"
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full w-full origin-left rounded-[inherit] bg-[linear-gradient(90deg,var(--ap-accent),#f0abfc)] transition-transform duration-200 ease-linear motion-reduce:transition-none"
                        style={{ transform: `scaleX(${linkFill})` }}
                      />
                    </span>
                  ) : null}

                  <span
                    className={`relative grid h-[62px] w-[62px] flex-none place-items-center rounded-[20px] border bg-[var(--ap-tile)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[border-color,box-shadow,transform] duration-300 max-[460px]:h-[54px] max-[460px]:w-[54px] max-[460px]:rounded-[17px] ${
                      AVATAR_STATE[state] || AVATAR_STATE.idle
                    }`}
                  >
                    <span
                      className={`h-9 w-9 rounded-[46%_54%_52%_48%/56%_44%_56%_44%] bg-[radial-gradient(72%_72%_at_30%_24%,color-mix(in_srgb,var(--ap-a)_92%,white),var(--ap-b)_76%)] shadow-[inset_-4px_-6px_10px_rgba(0,0,0,0.26),0_8px_16px_-8px_var(--ap-b)] transition-[filter,transform,opacity] duration-300 max-[460px]:h-[31px] max-[460px]:w-[31px] ${
                        BLOB_STATE[state] || ''
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(158deg,rgba(255,255,255,0.13),transparent_44%)]"
                      aria-hidden="true"
                    />
                    {state === 'done' ? (
                      <span
                        className="absolute -right-1 -bottom-1 grid h-[18px] w-[18px] place-items-center rounded-full border-2 border-[var(--ap-panel)] bg-[var(--ap-ok)] text-[#06231a] [&>svg]:h-[9px] [&>svg]:w-[9px] [&>svg]:stroke-[3]"
                        aria-hidden="true"
                      >
                        <Check />
                      </span>
                    ) : null}
                    {state === 'active' ? (
                      <span
                        className="absolute -right-px -bottom-px h-[9px] w-[9px] rounded-full bg-[var(--ap-accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--ap-accent)_22%,transparent)] motion-safe:animate-pulse"
                        aria-hidden="true"
                      />
                    ) : null}
                    {state === 'blocked' ? (
                      <span
                        className="absolute -right-1 -bottom-1 grid h-[18px] w-[18px] place-items-center rounded-full border-2 border-[var(--ap-panel)] bg-[var(--ap-danger)] text-[#2a0a0f] [&>svg]:h-[9px] [&>svg]:w-[9px] [&>svg]:stroke-[3]"
                        aria-hidden="true"
                      >
                        <Cross />
                      </span>
                    ) : null}
                  </span>

                  <span
                    className={`flex min-w-0 max-w-full flex-col items-center gap-px transition-opacity duration-300 ${
                      state === 'idle' ? 'opacity-55' : ''
                    }`}
                  >
                    <span className="max-w-full truncate text-[12.5px] font-semibold tracking-[-0.01em] text-[color:var(--ap-ink)]">
                      {agent.name}
                    </span>
                    <span className="max-w-full truncate text-[11px] text-[color:var(--ap-muted)] max-[360px]:hidden">
                      {agent.role}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>

          <div
            className="relative h-2 rounded-full bg-[var(--ap-track)] shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]"
            role="progressbar"
            aria-label="Pipeline progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <span
              className={`absolute inset-y-0 left-0 max-w-full rounded-[inherit] shadow-[0_0_14px_-2px_rgba(192,132,252,0.7)] transition-[width] duration-200 ease-linear motion-reduce:transition-none ${
                blocked
                  ? 'bg-[linear-gradient(90deg,#f43f5e,#fb7185)]'
                  : 'bg-[linear-gradient(90deg,#6366f1,#818cf8_34%,#c084fc_72%,#f0abfc)]'
              }`}
              style={{ width: `${progress * 100}%` }}
            />
            <span
              className={`absolute top-1/2 -ml-[7px] h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-[left] duration-200 ease-linear motion-reduce:transition-none ${
                blocked ? 'bg-[#ffe4e6]' : 'bg-[#efe9ff]'
              }`}
              style={{ left: `${progress * 100}%` }}
            />
          </div>
        </div>

        <div
          className={`flex min-w-0 items-center gap-3 rounded-[16px] border px-3 py-2.5 transition-colors ${
            blocked
              ? 'border-[color:color-mix(in_srgb,var(--ap-danger)_30%,transparent)] bg-[color:color-mix(in_srgb,var(--ap-danger)_8%,var(--ap-panel-2))]'
              : 'border-[var(--ap-line)] bg-[var(--ap-panel-2)]'
          }`}
          data-state={blocked ? 'blocked' : 'active'}
        >
          <span
            className="grid h-10 w-10 flex-none place-items-center rounded-[13px] border border-[var(--ap-line)] bg-[var(--ap-tile)]"
            aria-hidden="true"
            style={{ '--ap-a': statusAgent.colors[0], '--ap-b': statusAgent.colors[1] } as CSSProperties}
          >
            <span className="h-6 w-6 rounded-[46%_54%_52%_48%/56%_44%_56%_44%] bg-[radial-gradient(72%_72%_at_30%_24%,color-mix(in_srgb,var(--ap-a)_92%,white),var(--ap-b)_76%)] shadow-[inset_-4px_-6px_10px_rgba(0,0,0,0.26),0_8px_16px_-8px_var(--ap-b)]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-[13px] font-semibold tracking-[-0.01em] text-[color:var(--ap-ink)]">
                {statusAgent.name}
              </span>
              {chip(statusTone, statusLabel)}
            </div>
            <p
              className={`m-0 truncate text-xs ${
                blocked
                  ? 'text-[color:color-mix(in_srgb,var(--ap-danger)_62%,var(--ap-ink))]'
                  : 'text-[color:var(--ap-muted)]'
              }`}
            >
              {statusText}
            </p>
          </div>
        </div>

        <section
          className="grid gap-2 rounded-[16px] border border-[var(--ap-line)] bg-[var(--ap-panel)] p-3"
          aria-label="Activity log"
        >
          <header className="flex items-baseline justify-between gap-2.5">
            <h4 className="m-0 text-[12.5px] font-semibold tracking-[-0.01em] text-[color:var(--ap-ink)]">
              Activity Log
            </h4>
            <span className="text-[11px] tabular-nums text-[color:var(--ap-muted)]">
              <b className="font-semibold text-[color:var(--ap-ink)]">{visibleEvents.length}</b> events
            </span>
          </header>
          <ol
            className="grid h-[116px] list-none content-start gap-[5px] overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent_0,#000_12px)] [scrollbar-width:thin] max-[460px]:h-[104px]"
            ref={logRef}
            aria-live="polite"
            aria-relevant="additions"
          >
            {visibleEvents.length === 0 ? (
              <li className="flex h-full items-center text-[11.5px] text-[color:var(--ap-faint)]">
                Listening for pipeline events…
              </li>
            ) : (
              visibleEvents.map(event => (
                <li
                  className={`flex items-baseline gap-[7px] font-mono text-[11px] leading-[1.5] motion-safe:animate-[ap-log-in_340ms_cubic-bezier(0.22,1,0.36,1)_both] ${
                    LOG_TONE[event.tone] || LOG_TONE.agent
                  }`}
                  key={event.id}
                  data-tone={event.tone}
                >
                  <span className="w-7 flex-none text-right tabular-nums text-[color:var(--ap-faint)]">
                    {event.at.toFixed(1)}s
                  </span>
                  <span
                    className={`h-1 w-1 flex-none -translate-y-0.5 rounded-full ${
                      LOG_DOT[event.tone] || LOG_DOT.agent
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{event.text}</span>
                </li>
              ))
            )}
          </ol>
        </section>

        <footer className="-mx-4 -mb-4 flex items-center gap-2.5 border-t border-[var(--ap-line)] bg-[color-mix(in_srgb,var(--ap-ink)_3%,transparent)] px-4 py-2.5 max-[460px]:-mx-[13px] max-[460px]:-mb-[13px] max-[460px]:px-[13px] max-[460px]:py-[9px]">
          <div className="flex flex-none items-center gap-1.5">
            <button
              type="button"
              className="grid h-[26px] w-[26px] place-items-center rounded-[9px] border border-[var(--ap-line-strong)] bg-[var(--ap-panel-2)] text-[color:var(--ap-ink)] transition-colors hover:bg-[color-mix(in_srgb,var(--ap-ink)_10%,var(--ap-panel-2))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)] active:scale-95 [&>svg]:h-3 [&>svg]:w-3"
              aria-label={ended ? 'Replay run' : playing ? 'Pause run' : 'Play run'}
              onClick={() => (ended ? restart() : setPlaying(value => !value))}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              type="button"
              className="grid h-[26px] w-[26px] place-items-center rounded-[9px] border border-[var(--ap-line-strong)] bg-[var(--ap-panel-2)] text-[color:var(--ap-ink)] transition-colors hover:bg-[color-mix(in_srgb,var(--ap-ink)_10%,var(--ap-panel-2))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ap-accent)] active:scale-95 [&>svg]:h-3 [&>svg]:w-3"
              aria-label="Restart run"
              onClick={restart}
            >
              <Restart />
            </button>
          </div>
          <p className="m-0 truncate text-[11.5px] text-[color:var(--ap-muted)]">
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
          <span className="ml-auto flex-none text-[11px] tabular-nums whitespace-nowrap text-[color:var(--ap-muted)]">
            {agents.length} agents
          </span>
        </footer>
      </div>
    </section>
  );
};

export default AgentPipeline;
