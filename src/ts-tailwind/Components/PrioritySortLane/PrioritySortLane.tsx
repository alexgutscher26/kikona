'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent
} from 'react';

export type LanePriority = 'critical' | 'high' | 'medium' | 'low';
export type LaneStatus = 'pending' | 'done';

export interface LaneTask {
  id?: string;
  title: string;
  priority?: LanePriority;
  status?: LaneStatus;
}

export interface PrioritySortLaneProps {
  initialTasks?: LaneTask[];
  laneLabel?: string;
  autoPlay?: boolean;
  speed?: number;
  cycle?: boolean;
  pauseOnHover?: boolean;
  onSequenceComplete?: () => void;
  theme?: 'dark' | 'light';
  className?: string;
  style?: CSSProperties;
}

type NormalizedTask = {
  id: string;
  title: string;
  priority: LanePriority;
  status: LaneStatus;
};

const STEP_MS = 2100;
const HOLD_MS = 2400;

const PRIORITY_LABEL: Record<LanePriority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low'
};

const DEFAULT_TASKS: LaneTask[] = [
  { id: 'syn-flood', title: 'Mitigate SYN flood surge on border routers', priority: 'critical', status: 'pending' },
  {
    id: 'drain-node',
    title: 'Drain unstable worker node in cluster eu-west',
    priority: 'critical',
    status: 'pending'
  },
  { id: 'rollback-cache', title: 'Rollback poisoned model cache partition', priority: 'high', status: 'pending' },
  { id: 'status-update', title: 'Broadcast status update on incident portal', priority: 'medium', status: 'pending' },
  {
    id: 'cold-start',
    title: 'Benchmark cold-start overhead of the inference pool',
    priority: 'medium',
    status: 'pending'
  },
  { id: 'flame-graph', title: 'Extract flame graph of thread contention', priority: 'low', status: 'done' }
];

const THEMES = {
  dark: {
    '--psl-surface': '#141416',
    '--psl-panel': '#0c0c0e',
    '--psl-row': '#19191c',
    '--psl-row-done': '#121214',
    '--psl-row-hover': '#1f1f23',
    '--psl-line': 'rgba(255, 255, 255, 0.07)',
    '--psl-ink': '#f4f4f6',
    '--psl-muted': 'rgba(244, 244, 246, 0.52)',
    '--psl-faint': 'rgba(244, 244, 246, 0.3)',
    '--psl-chip': '#232327',
    '--psl-badge': '#ececef',
    '--psl-badge-ink': '#141416',
    '--psl-ok': '#34d399',
    '--psl-warn': '#fbbf24',
    '--psl-danger': '#fb7185',
    '--psl-accent': '#3b82f6',
    '--psl-shadow': '0 30px 70px -40px rgba(0, 0, 0, 0.94)'
  },
  light: {
    '--psl-surface': '#ffffff',
    '--psl-panel': '#f7f8fb',
    '--psl-row': '#ffffff',
    '--psl-row-done': '#fbfbfd',
    '--psl-row-hover': '#eef1f6',
    '--psl-line': 'rgba(23, 23, 27, 0.08)',
    '--psl-ink': '#17171b',
    '--psl-muted': 'rgba(23, 23, 27, 0.56)',
    '--psl-faint': 'rgba(23, 23, 27, 0.3)',
    '--psl-chip': '#eceef3',
    '--psl-badge': '#17171b',
    '--psl-badge-ink': '#ffffff',
    '--psl-ok': '#059669',
    '--psl-warn': '#b45309',
    '--psl-danger': '#be123c',
    '--psl-accent': '#2563eb',
    '--psl-shadow': '0 24px 60px -38px rgba(24, 24, 27, 0.35)'
  }
};

const CHIP_TONE: Record<LanePriority | 'done', string> = {
  critical:
    'border-[color:color-mix(in_srgb,var(--psl-danger)_32%,transparent)] bg-[color:color-mix(in_srgb,var(--psl-danger)_13%,transparent)] text-[color:color-mix(in_srgb,var(--psl-danger)_84%,var(--psl-ink))]',
  high: 'border-[color:color-mix(in_srgb,var(--psl-warn)_32%,transparent)] bg-[color:color-mix(in_srgb,var(--psl-warn)_13%,transparent)] text-[color:color-mix(in_srgb,var(--psl-warn)_84%,var(--psl-ink))]',
  medium: 'border-[var(--psl-line)] bg-[var(--psl-chip)] text-[var(--psl-muted)]',
  low: 'border-[color:color-mix(in_srgb,var(--psl-accent)_26%,transparent)] bg-[color:color-mix(in_srgb,var(--psl-accent)_11%,transparent)] text-[color:color-mix(in_srgb,var(--psl-accent)_78%,var(--psl-ink))]',
  done: 'border-[color:color-mix(in_srgb,var(--psl-ok)_26%,transparent)] bg-[color:color-mix(in_srgb,var(--psl-ok)_11%,transparent)] text-[color:color-mix(in_srgb,var(--psl-ok)_86%,var(--psl-ink))]'
};

const KEYFRAMES = `@keyframes psl-check {
  0% { opacity: 0; transform: scale(0.4) }
  60% { opacity: 1; transform: scale(1.14) }
  100% { opacity: 1; transform: scale(1) }
}`;

const normalizeTasks = (list?: LaneTask[]): NormalizedTask[] =>
  (Array.isArray(list) && list.length ? list : DEFAULT_TASKS).map((task, index) => ({
    id: String(task?.id ?? `task-${index + 1}`),
    title: String(task?.title ?? 'Untitled task'),
    priority: task?.priority ?? 'medium',
    status: task?.status === 'done' ? 'done' : 'pending'
  }));

const Siren = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M4 10.6v3c0 .6.5 1.1 1.1 1.1H7l2.7 3.1c.5.6 1.4.2 1.4-.6V7c0-.8-.9-1.2-1.4-.6L7 9.5H5.1C4.5 9.5 4 10 4 10.6Z"
      fill="currentColor"
    />
    <path
      d="M14.6 8.5a4.2 4.2 0 0 1 0 6.4M16.9 6.3a7.4 7.4 0 0 1 0 10.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const Grip = () => (
  <svg viewBox="0 0 10 16" aria-hidden="true" fill="currentColor">
    {[4, 8, 12].map(y => (
      <g key={y}>
        <circle cx="3.4" cy={y} r="1" />
        <circle cx="6.6" cy={y} r="1" />
      </g>
    ))}
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m5.5 12.6 4.2 4.2 8.8-9.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const PrioritySortLane = ({
  initialTasks = DEFAULT_TASKS,
  laneLabel = 'Engine Roadmap',
  autoPlay = true,
  speed = 1,
  cycle = true,
  pauseOnHover = true,
  onSequenceComplete,
  theme = 'dark',
  className = '',
  style
}: PrioritySortLaneProps) => {
  const initial = useMemo(() => normalizeTasks(initialTasks), [initialTasks]);
  const signature = useMemo(() => initial.map(task => `${task.id}:${task.status}`).join('|'), [initial]);

  const initialRef = useRef(initial);
  initialRef.current = initial;

  const [tasks, setTasks] = useState<NormalizedTask[]>(initial);
  const [hovered, setHovered] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    setTasks(initialRef.current);
    setDraggingId(null);
    completedRef.current = false;
  }, [signature]);

  const pending = tasks.filter(task => task.status !== 'done');
  const resolved = tasks.length - pending.length;
  const critical = pending.filter(task => task.priority === 'critical').length;
  const paused = draggingId !== null || (pauseOnHover && hovered);
  const pendingCount = pending.length;

  useEffect(() => {
    if (!autoPlay || paused || !pendingCount) return undefined;

    const interval = Math.max(380, STEP_MS / Math.max(0.1, speed));
    const timer = window.setInterval(() => {
      setTasks(current => {
        const index = current.findIndex(task => task.status !== 'done');
        if (index < 0) return current;
        return current.map((task, taskIndex) => (taskIndex === index ? { ...task, status: 'done' } : task));
      });
    }, interval);

    return () => window.clearInterval(timer);
  }, [autoPlay, paused, pendingCount, speed]);

  useEffect(() => {
    if (pendingCount) {
      completedRef.current = false;
      return undefined;
    }
    if (completedRef.current) return undefined;

    completedRef.current = true;
    if (onSequenceComplete) onSequenceComplete();
    if (!cycle) return undefined;

    const timer = window.setTimeout(() => {
      setTasks(initialRef.current);
      completedRef.current = false;
    }, HOLD_MS);

    return () => window.clearTimeout(timer);
  }, [pendingCount, cycle, onSequenceComplete]);

  useEffect(() => {
    if (!draggingId) return undefined;

    const handleMove = (event: PointerEvent) => {
      const element = document.elementFromPoint(event.clientX, event.clientY);
      const row = element?.closest?.('[data-task-id]');
      const targetId = row?.getAttribute('data-task-id');
      if (!targetId || targetId === draggingId) return;

      setTasks(current => {
        const from = current.findIndex(task => task.id === draggingId);
        const to = current.findIndex(task => task.id === targetId);
        if (from < 0 || to < 0 || from === to) return current;
        const next = [...current];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        return next;
      });
    };

    const endDrag = () => setDraggingId(null);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, [draggingId]);

  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (event.button !== 0) return;
    event.preventDefault();
    setDraggingId(id);
  };

  const moveBy = (id: string, delta: number) =>
    setTasks(current => {
      const from = current.findIndex(task => task.id === id);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });

  const rank = new Map<string, number>();
  let position = 0;
  tasks.forEach(task => {
    if (task.status !== 'done') rank.set(task.id, (position += 1));
  });

  return (
    <section
      className={`relative flex w-full justify-center text-left text-[var(--psl-ink)] ${className}`.trim()}
      style={{ ...THEMES[theme], ...style }}
      data-dragging={draggingId !== null}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Priority sort lane"
    >
      <style>{KEYFRAMES}</style>

      <div className="flex w-full max-w-[560px] flex-col rounded-[26px] border border-[var(--psl-line)] bg-[var(--psl-surface)] p-1.5 shadow-[var(--psl-shadow)]">
        <header className="flex min-w-0 items-center gap-[9px] px-2.5 pb-2.5 pt-2">
          <span
            className="grid size-[26px] flex-none place-items-center rounded-lg bg-[linear-gradient(150deg,#60a5fa,#2563eb_58%,#1d4ed8)] text-[#f8fbff] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_14px_-8px_rgba(37,99,235,0.9)]"
            aria-hidden="true"
          >
            <Siren />
          </span>
          <h3 className="m-0 min-w-0 truncate text-[15.5px] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--psl-ink)]">
            Priority Sort Lane
          </h3>
          <span className="ml-auto inline-flex max-w-[46%] flex-none items-center gap-1.5 overflow-hidden text-ellipsis whitespace-nowrap rounded-full border border-[var(--psl-line)] bg-[var(--psl-panel)] px-[9px] py-1 text-[10.5px] font-medium tracking-[0.005em] text-[color:color-mix(in_srgb,var(--psl-ink)_82%,transparent)]">
            <i className="block size-1.5 flex-none rounded-full bg-[var(--psl-ok)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--psl-ok)_16%,transparent)]" />
            {laneLabel}
          </span>
        </header>

        <ul className="m-0 flex list-none flex-col gap-[3px] rounded-[18px] border border-[var(--psl-line)] bg-[var(--psl-panel)] p-1.5">
          {tasks.map(task => {
            const done = task.status === 'done';
            const dragging = draggingId === task.id;
            return (
              <li
                key={task.id}
                data-task-id={task.id}
                data-done={done}
                data-dragging={dragging}
                className={`flex min-h-[42px] items-center gap-[9px] rounded-[11px] py-1.5 pl-[3px] pr-2.5 transition-[background-color,box-shadow,opacity] duration-200 ${
                  dragging
                    ? 'z-[2] bg-[var(--psl-row-hover)] opacity-[0.94] shadow-[0_12px_26px_-16px_rgba(0,0,0,0.9),0_0_0_1px_color-mix(in_srgb,var(--psl-accent)_42%,transparent)] select-none'
                    : 'bg-[var(--psl-row)] hover:bg-[var(--psl-row-hover)]'
                } ${done && !dragging ? 'bg-[var(--psl-row-done)]' : ''}`}
              >
                <button
                  type="button"
                  aria-label={`Reorder ${task.title}`}
                  onPointerDown={event => startDrag(event, task.id)}
                  onKeyDown={(event: ReactKeyboardEvent<HTMLButtonElement>) => {
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      moveBy(task.id, -1);
                    }
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      moveBy(task.id, 1);
                    }
                  }}
                  className="grid h-7 w-4 flex-none cursor-grab touch-none place-items-center rounded-md border-0 bg-transparent p-0 text-[var(--psl-faint)] transition-colors duration-150 hover:bg-[color:color-mix(in_srgb,var(--psl-ink)_6%,transparent)] hover:text-[var(--psl-muted)] active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--psl-accent)]"
                >
                  <Grip />
                </button>

                <span
                  aria-hidden="true"
                  className={`grid size-6 flex-none place-items-center rounded-full text-[9.5px] font-semibold tabular-nums tracking-[0.01em] ${
                    done
                      ? 'bg-[color:color-mix(in_srgb,var(--psl-ok)_14%,transparent)] text-[var(--psl-ok)]'
                      : 'bg-[var(--psl-badge)] text-[var(--psl-badge-ink)]'
                  }`}
                >
                  {done ? (
                    <span className="[animation:psl-check_320ms_cubic-bezier(0.22,1,0.36,1)]">
                      <Check />
                    </span>
                  ) : (
                    String(rank.get(task.id) ?? 0).padStart(2, '0')
                  )}
                </span>

                <span
                  className={`min-w-0 flex-1 truncate text-[13.5px] leading-[1.3] tracking-[-0.012em] ${
                    done
                      ? 'font-medium text-[color:color-mix(in_srgb,var(--psl-ink)_55%,transparent)]'
                      : 'font-semibold text-[var(--psl-ink)]'
                  }`}
                >
                  {task.title}
                </span>

                <span
                  className={`flex-none whitespace-nowrap rounded-[7px] border px-2 py-0.5 text-[10.5px] font-medium leading-[1.6] tracking-[0.005em] ${
                    CHIP_TONE[done ? 'done' : task.priority]
                  }`}
                >
                  {done ? 'Done' : PRIORITY_LABEL[task.priority]}
                </span>
              </li>
            );
          })}
        </ul>

        <footer className="flex items-center gap-1.5 px-2.5 pb-1.5 pt-2.5">
          <span className="mr-auto text-[11.5px] text-[var(--psl-muted)]">Drag to prioritize</span>
          <span className="flex-none whitespace-nowrap rounded-full bg-[color:color-mix(in_srgb,var(--psl-ok)_12%,transparent)] px-[9px] py-1 text-[10.5px] font-medium tabular-nums text-[color:color-mix(in_srgb,var(--psl-ok)_86%,var(--psl-ink))]">
            {resolved} resolved
          </span>
          <span className="flex-none whitespace-nowrap rounded-full bg-[var(--psl-chip)] px-[9px] py-1 text-[10.5px] font-medium tabular-nums text-[var(--psl-muted)]">
            {critical} critical · {tasks.length} total
          </span>
        </footer>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="absolute m-[-1px] h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip-path:inset(50%)]"
      >
        {pendingCount
          ? `${pendingCount} pending, ${critical} critical, ${resolved} resolved.`
          : `Lane balanced. ${resolved} of ${tasks.length} tasks resolved.`}
      </span>
    </section>
  );
};

export default PrioritySortLane;
