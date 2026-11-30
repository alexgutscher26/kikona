import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent
} from 'react';
import './PrioritySortLane.css';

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
  <svg viewBox="0 0 10 16" aria-hidden="true">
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
      className={`priority-sort-lane ${className}`.trim()}
      data-theme={theme}
      data-dragging={draggingId !== null}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="Priority sort lane"
    >
      <div className="priority-sort-lane__card">
        <header className="priority-sort-lane__header">
          <span className="priority-sort-lane__mark" aria-hidden="true">
            <Siren />
          </span>
          <h3 className="priority-sort-lane__heading">Priority Sort Lane</h3>
          <span className="priority-sort-lane__lane">
            <i className="priority-sort-lane__lane-dot" aria-hidden="true" />
            {laneLabel}
          </span>
        </header>

        <ul className="priority-sort-lane__list">
          {tasks.map(task => {
            const done = task.status === 'done';
            return (
              <li
                key={task.id}
                data-task-id={task.id}
                data-done={done}
                data-dragging={draggingId === task.id}
                className="priority-sort-lane__row"
              >
                <button
                  type="button"
                  className="priority-sort-lane__grip"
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
                >
                  <Grip />
                </button>

                <span className="priority-sort-lane__badge" data-done={done} aria-hidden="true">
                  {done ? <Check /> : String(rank.get(task.id) ?? 0).padStart(2, '0')}
                </span>

                <span className="priority-sort-lane__title">{task.title}</span>

                <span className="priority-sort-lane__chip" data-tone={done ? 'done' : task.priority}>
                  {done ? 'Done' : PRIORITY_LABEL[task.priority]}
                </span>
              </li>
            );
          })}
        </ul>

        <footer className="priority-sort-lane__footer">
          <span className="priority-sort-lane__hint">Drag to prioritize</span>
          <span className="priority-sort-lane__stat" data-tone="ok">
            {resolved} resolved
          </span>
          <span className="priority-sort-lane__stat">
            {critical} critical · {tasks.length} total
          </span>
        </footer>
      </div>

      <span role="status" aria-live="polite" className="priority-sort-lane__sr-only">
        {pendingCount
          ? `${pendingCount} pending, ${critical} critical, ${resolved} resolved.`
          : `Lane balanced. ${resolved} of ${tasks.length} tasks resolved.`}
      </span>
    </section>
  );
};

export default PrioritySortLane;
