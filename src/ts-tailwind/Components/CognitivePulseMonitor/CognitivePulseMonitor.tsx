'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

export interface CognitiveTask {
  id: string;
  title: string;
  phase: string;
  steps: string[];
}

export interface CognitivePulseMonitorProps {
  tasks?: CognitiveTask[];
  autoPlay?: boolean;
  speed?: number;
  cycle?: boolean;
  pauseOnHover?: boolean;
  theme?: 'dark' | 'light';
  onSequenceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

const FRAME_MS = 12000;
const HOLD_MS = 1200;

const TASKS: CognitiveTask[] = [
  {
    id: 'zk-circuit',
    title: 'Verify cryptographic zero-knowledge proof circuit',
    phase: 'Ingesting context',
    steps: [
      'Ingest arithmetic constraint system (R1CS)',
      'Inspect elliptic curve pairing parameters',
      'Evaluate soundness against malicious provers',
      'Constraint underflow detected on gate #842'
    ]
  },
  {
    id: 'consensus',
    title: 'Synthesize distributed consensus algorithm',
    phase: 'Analyzing proofs',
    steps: [
      'Parse Paxos & Raft protocols',
      'Analyze Byzantine fault tolerance proofs',
      'Formulate leader election quorum invariants',
      'Implement state machine replication engine',
      'Verify network partition split-brain resilience'
    ]
  },
  {
    id: 'rag-trace',
    title: 'Audit retrieval augmented generation trace',
    phase: 'Tracing recall',
    steps: [
      'Hydrate the retrieval index for the support corpus',
      'Score 320 candidate chunks against the query',
      'Detect citation drift in the second-hop answer',
      'Re-rank grounded passages by entailment'
    ]
  }
];

const THEMES: Record<'dark' | 'light', Record<string, string>> = {
  dark: {
    '--cpm-surface': '#141416',
    '--cpm-sheen': 'radial-gradient(120% 100% at 10% -30%, rgba(56, 189, 248, 0.1), transparent 60%)',
    '--cpm-panel': '#0b0b0d',
    '--cpm-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.025), transparent 40%)',
    '--cpm-track': '#09090b',
    '--cpm-active': '#1d1d21',
    '--cpm-tile': '#1b1b1f',
    '--cpm-line': 'rgba(255, 255, 255, 0.07)',
    '--cpm-line-strong': 'rgba(255, 255, 255, 0.14)',
    '--cpm-ink': '#f4f4f6',
    '--cpm-muted': 'rgba(244, 244, 246, 0.52)',
    '--cpm-faint': 'rgba(244, 244, 246, 0.28)',
    '--cpm-ok': '#34d399',
    '--cpm-warn': '#fbbf24',
    '--cpm-danger': '#fb7185',
    '--cpm-accent': '#3b82f6',
    '--cpm-check-ink': '#04140d',
    '--cpm-track-shadow': 'inset 0 1px 3px rgba(0, 0, 0, 0.55)',
    '--cpm-shadow': '0 30px 70px -40px rgba(0, 0, 0, 0.94)'
  },
  light: {
    '--cpm-surface': '#ffffff',
    '--cpm-sheen': 'radial-gradient(120% 100% at 10% -30%, rgba(14, 165, 233, 0.09), transparent 60%)',
    '--cpm-panel': '#f7f8fb',
    '--cpm-panel-sheen': 'linear-gradient(180deg, rgba(255, 255, 255, 0.9), transparent 44%)',
    '--cpm-track': '#eceef3',
    '--cpm-active': '#eceff5',
    '--cpm-tile': '#ffffff',
    '--cpm-line': 'rgba(24, 24, 27, 0.08)',
    '--cpm-line-strong': 'rgba(24, 24, 27, 0.16)',
    '--cpm-ink': '#17171b',
    '--cpm-muted': 'rgba(23, 23, 27, 0.56)',
    '--cpm-faint': 'rgba(23, 23, 27, 0.3)',
    '--cpm-ok': '#059669',
    '--cpm-warn': '#b45309',
    '--cpm-danger': '#be123c',
    '--cpm-accent': '#2563eb',
    '--cpm-check-ink': '#ffffff',
    '--cpm-track-shadow': 'inset 0 1px 3px rgba(24, 24, 27, 0.08)',
    '--cpm-shadow': '0 24px 60px -38px rgba(24, 24, 27, 0.35)'
  }
};

const STEP_TONE = {
  done: 'text-[color:color-mix(in_srgb,var(--cpm-ink)_82%,transparent)]',
  active:
    'bg-[var(--cpm-active)] font-semibold text-[var(--cpm-ink)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cpm-ink)_6%,transparent)]',
  pending: 'text-[var(--cpm-muted)]'
};

const STATUS_TONE = {
  ok: 'bg-[var(--cpm-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cpm-ok)_16%,transparent)]',
  warm: 'bg-[var(--cpm-warn)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cpm-warn)_16%,transparent)]',
  hot: 'bg-[var(--cpm-danger)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cpm-danger)_16%,transparent)]',
  done: 'bg-[var(--cpm-danger)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--cpm-danger)_16%,transparent)]'
};

const KEYFRAMES = `@keyframes cpm-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: translateY(0) } }
@keyframes cpm-spin { to { transform: rotate(360deg) } }
@keyframes cpm-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.4 } }`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const normalizeTasks = (list: CognitiveTask[] | undefined) =>
  (Array.isArray(list) ? list : [])
    .map((task, index) => ({
      id: String(task?.id ?? `task-${index + 1}`),
      title: String(task?.title ?? `Cognitive task ${index + 1}`),
      phase: String(task?.phase ?? 'Monitoring'),
      steps: (Array.isArray(task?.steps) ? task.steps : []).map(step => String(step)).filter(Boolean)
    }))
    .filter(task => task.steps.length > 0);

const Mark = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[18px]"
  >
    <path d="M2.5 12.5h3.2l2.1-5.6 3.2 11 2.4-8.4 1.9 3h6.2" strokeWidth="2.1" />
  </svg>
);

const Check = () => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-[11px] [stroke-width:2.8]"
  >
    <path d="M4 8.4l2.6 2.6L12 4.8" />
  </svg>
);

const CognitivePulseMonitor = ({
  tasks = TASKS,
  autoPlay = true,
  speed = 1,
  cycle = true,
  pauseOnHover = true,
  theme = 'dark',
  onSequenceComplete,
  className = '',
  style
}: CognitivePulseMonitorProps) => {
  const list = useMemo(() => normalizeTasks(tasks), [tasks]);
  const signature = useMemo(() => list.map(item => `${item.id}:${item.steps.length}`).join('|'), [list]);

  const [index, setIndex] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [phase, setPhase] = useState<string>('running');
  const [hovered, setHovered] = useState<boolean>(false);

  const progressRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  const task = list[index];

  useEffect(() => {
    progressRef.current = 0;
    completedRef.current = false;
    setProgress(0);
    setIndex(0);
    setPhase('running');
  }, [signature]);

  useEffect(() => {
    if (!task || phase !== 'running' || !autoPlay) return undefined;
    if (pauseOnHover && hovered) return undefined;

    const pace = clamp(Number(speed) || 1, 0.25, 5);
    const duration = FRAME_MS / pace;

    const base = Math.min(progressRef.current, duration);
    const started = performance.now();

    const tick = () => {
      const elapsed = base + (performance.now() - started);
      const next = Math.min(100, (elapsed / duration) * 100);

      progressRef.current = Math.min(elapsed, duration);
      setProgress(next);

      if (next >= 100) {
        progressRef.current = duration;
        setPhase('done');
      }
    };

    const timer = window.setInterval(tick, 80);
    return () => window.clearInterval(timer);
  }, [task, phase, autoPlay, speed, hovered, pauseOnHover]);

  useEffect(() => {
    if (phase !== 'done') return undefined;

    if (!completedRef.current) {
      completedRef.current = true;
      onSequenceComplete?.();
    }

    if (!cycle) return undefined;

    const timer = window.setTimeout(() => {
      progressRef.current = 0;
      completedRef.current = false;
      setProgress(0);
      setIndex(current => (current + 1) % list.length);
      setPhase('running');
    }, HOLD_MS);

    return () => window.clearTimeout(timer);
  }, [phase, cycle, list.length, onSequenceComplete]);

  if (!task) return null;

  const total = task.steps.length;
  const percent = Math.round(progress);
  const finished = phase === 'done' || percent >= 100;
  const activeIndex = finished ? total - 1 : Math.min(total - 1, Math.floor(progress / (100 / total)));
  const stepNumber = finished ? total : activeIndex + 1;
  const tone = finished ? 'done' : progress >= 85 ? 'hot' : progress >= 60 ? 'warm' : 'ok';
  const paused = !autoPlay || (pauseOnHover && hovered);
  const statusLabel = finished ? 'Epoch complete' : task.phase;

  const announcement = finished ? `Epoch complete. ${task.title}.` : `${task.title}. Step ${stepNumber} of ${total}.`;

  return (
    <section
      className={`w-full max-w-[520px] text-left text-[13px] leading-[1.4] [--cpm-ease:cubic-bezier(0.22,1,0.36,1)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style } as CSSProperties}
      aria-label="Cognitive pulse monitor"
      data-paused={paused ? 'true' : 'false'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <style>{KEYFRAMES}</style>

      <div className="flex flex-col rounded-[26px] border border-[var(--cpm-line)] bg-[var(--cpm-surface)] bg-[image:var(--cpm-sheen)] p-2 shadow-[var(--cpm-shadow)]">
        <header className="flex items-center gap-2.5 px-1.5 pb-2.5 pt-0.5">
          <span
            className="grid size-7 flex-none place-items-center rounded-[9px] bg-[linear-gradient(145deg,#60a5fa,#2563eb_55%,#1d4ed8)] text-[#f8fbff] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_18px_-10px_rgba(37,99,235,0.9)]"
            aria-hidden="true"
          >
            <Mark />
          </span>
          <h3 className="m-0 min-w-0 truncate text-[15px] font-semibold tracking-[-0.015em] text-[var(--cpm-ink)]">
            Cognitive Pulse Monitor
          </h3>
          <span className="ml-auto flex flex-none items-center gap-1.5 rounded-full border border-[var(--cpm-line)] bg-[var(--cpm-panel)] px-[9px] py-[5px] pl-[9px] pr-2.5 text-[10.5px] font-medium tracking-[0.005em] text-[var(--cpm-ink)]">
            <span
              className={`size-1.5 rounded-full [animation:cpm-pulse_2.4s_ease-in-out_infinite] ${STATUS_TONE[tone]}`}
              aria-hidden="true"
            />
            {statusLabel}
          </span>
        </header>

        <div
          key={task.id}
          className="flex flex-col overflow-hidden rounded-[18px] border border-[var(--cpm-line)] bg-[var(--cpm-panel)] bg-[image:var(--cpm-panel-sheen)] p-3.5 [animation:cpm-in_280ms_var(--cpm-ease)_both]"
        >
          <div className="flex items-center gap-3 px-0.5 pt-0.5">
            <p className="m-0 flex-1 text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] text-[var(--cpm-ink)] [overflow-wrap:anywhere]">
              {task.title}
            </p>
            <span className="flex-none whitespace-nowrap rounded-[9px] bg-[var(--cpm-tile)] px-[9px] py-[3px] text-[11px] font-medium tabular-nums tracking-[0.01em] text-[var(--cpm-muted)]">
              {stepNumber} / {total}
            </span>
          </div>

          <ol className="m-0 mt-3.5 flex list-none flex-col gap-0.5 p-0">
            {task.steps.map((step, stepIndex) => {
              const state =
                finished || stepIndex < activeIndex ? 'done' : stepIndex === activeIndex ? 'active' : 'pending';

              return (
                <li
                  key={step}
                  className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-[background-color,color,box-shadow] duration-200 [animation:cpm-in_260ms_var(--cpm-ease)_both] ${STEP_TONE[state]}`}
                >
                  <span className="grid size-4 flex-none place-items-center" aria-hidden="true">
                    {state === 'done' ? (
                      <span className="grid size-4 place-items-center rounded-full bg-[var(--cpm-ok)] text-[var(--cpm-check-ink)] shadow-[0_0_10px_-3px_color-mix(in_srgb,var(--cpm-ok)_70%,transparent)]">
                        <Check />
                      </span>
                    ) : state === 'active' ? (
                      <span className="size-[15px] rounded-full border-2 border-[color:color-mix(in_srgb,var(--cpm-ink)_16%,transparent)] border-t-[var(--cpm-ink)] [animation:cpm-spin_720ms_linear_infinite]" />
                    ) : (
                      <span className="size-3.5 rounded-full border-[1.5px] border-[var(--cpm-faint)]" />
                    )}
                  </span>
                  <span className="min-w-0 text-[12.5px] leading-[1.4] tracking-[-0.005em] [overflow-wrap:anywhere]">
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-[18px] px-0.5">
            <div className="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.01em] text-[var(--cpm-muted)]">
              <span>Progress</span>
              <span className="tabular-nums text-[color:color-mix(in_srgb,var(--cpm-ink)_78%,transparent)]">
                {percent}%
              </span>
            </div>
            <div
              className="relative mt-2 h-[30px] overflow-hidden rounded-full border border-[var(--cpm-line)] bg-[var(--cpm-track)] shadow-[var(--cpm-track-shadow)]"
              role="progressbar"
              aria-label={`${task.title} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span
                className="relative block h-full min-w-[3px] rounded-full bg-[linear-gradient(90deg,color-mix(in_srgb,var(--cpm-ink)_5%,transparent),color-mix(in_srgb,var(--cpm-ink)_16%,transparent))]"
                style={{ width: `${percent}%` }}
              >
                <span className="absolute right-px top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-[2px] bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
              </span>
            </div>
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

export default CognitivePulseMonitor;
