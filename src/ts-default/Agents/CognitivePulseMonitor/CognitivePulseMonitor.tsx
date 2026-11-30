'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';

import './CognitivePulseMonitor.css';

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
      className={`cognitive-pulse-monitor ${className}`.trim()}
      data-theme={theme}
      data-state={phase}
      data-paused={paused ? 'true' : 'false'}
      style={style}
      aria-label="Cognitive pulse monitor"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="cognitive-pulse-monitor__frame">
        <header className="cognitive-pulse-monitor__head">
          <span className="cognitive-pulse-monitor__mark" aria-hidden="true">
            <Mark />
          </span>
          <h3 className="cognitive-pulse-monitor__title">Cognitive Pulse Monitor</h3>
          <span className="cognitive-pulse-monitor__status" data-tone={tone}>
            <span className="cognitive-pulse-monitor__status-dot" aria-hidden="true" />
            {statusLabel}
          </span>
        </header>

        <div className="cognitive-pulse-monitor__panel" key={task.id}>
          <div className="cognitive-pulse-monitor__task">
            <p className="cognitive-pulse-monitor__task-title">{task.title}</p>
            <span className="cognitive-pulse-monitor__count">
              {stepNumber} / {total}
            </span>
          </div>

          <ol className="cognitive-pulse-monitor__steps">
            {task.steps.map((step, stepIndex) => {
              const state =
                finished || stepIndex < activeIndex ? 'done' : stepIndex === activeIndex ? 'active' : 'pending';

              return (
                <li className="cognitive-pulse-monitor__step" data-state={state} key={step}>
                  <span className="cognitive-pulse-monitor__step-icon" aria-hidden="true">
                    {state === 'done' ? (
                      <span className="cognitive-pulse-monitor__check">
                        <Check />
                      </span>
                    ) : state === 'active' ? (
                      <span className="cognitive-pulse-monitor__spinner" />
                    ) : (
                      <span className="cognitive-pulse-monitor__ring" />
                    )}
                  </span>
                  <span className="cognitive-pulse-monitor__step-text">{step}</span>
                </li>
              );
            })}
          </ol>

          <div className="cognitive-pulse-monitor__foot">
            <div className="cognitive-pulse-monitor__meta">
              <span>Progress</span>
              <span className="cognitive-pulse-monitor__percent">{percent}%</span>
            </div>
            <div
              className="cognitive-pulse-monitor__track"
              role="progressbar"
              aria-label={`${task.title} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span className="cognitive-pulse-monitor__fill" style={{ width: `${percent}%` }}>
                <span className="cognitive-pulse-monitor__marker" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <span className="cognitive-pulse-monitor__sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </section>
  );
};

export default CognitivePulseMonitor;
