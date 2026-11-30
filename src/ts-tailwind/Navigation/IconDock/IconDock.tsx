'use client';

import React, { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export type IconDockIcon =
  | 'terminal'
  | 'code'
  | 'git'
  | 'database'
  | 'cloud'
  | 'palette'
  | 'sparkles'
  | 'monitor'
  | 'shield'
  | 'package'
  | 'layers'
  | 'zap';

export interface IconDockItem {
  id: string;
  label: string;
  icon?: IconDockIcon;
  color?: string;
  dividerBefore?: boolean;
}

export interface IconDockProps {
  items?: IconDockItem[];
  labels?: boolean;
  activeId?: string;
  size?: number;
  showTooltips?: boolean;
  onSelect?: (item: IconDockItem) => void;
  className?: string;
}

const GLYPHS: Record<IconDockIcon, ReactNode> = {
  terminal: <path d="M4.5 6.5 10 12l-5.5 5.5M12.5 17.5H19" />,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />,
  git: (
    <>
      <circle cx="6.5" cy="5" r="2.4" />
      <circle cx="6.5" cy="19" r="2.4" />
      <circle cx="17.5" cy="9" r="2.4" />
      <path d="M6.5 7.4v9.2M17.5 11.4a6 6 0 0 1-6 6H8.9" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.8" />
      <path d="M5 6v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V6M5 12v6c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8v-6" />
    </>
  ),
  cloud: <path d="M7.5 18.5h9.2a4 4 0 0 0 .5-8 5.6 5.6 0 0 0-10.7 1.2A3.4 3.4 0 0 0 7.5 18.5Z" />,
  palette: (
    <>
      <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2.2-.9 2.2-2 0-.7-.3-1.1-.3-1.8 0-1 .8-1.7 1.9-1.7h1.4c2 0 3.3-1.3 3.3-3.3 0-4.6-3.8-8.2-8.5-8.2Z" />
      <circle cx="8.4" cy="9.2" r="1.2" />
      <circle cx="12" cy="7.2" r="1.2" />
      <circle cx="15.4" cy="9.6" r="1.2" />
    </>
  ),
  sparkles: (
    <path d="M12 3.6l1.9 5.2 5.2 1.9-5.2 1.9L12 17.8l-1.9-5.2L4.9 10.7l5.2-1.9zM18.4 15.4l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z" />
  ),
  monitor: (
    <>
      <rect x="3.5" y="5" width="17" height="11.5" rx="2" />
      <path d="M9 20h6M12 16.5V20" />
    </>
  ),
  shield: <path d="M12 3.5 19 6v6c0 4-3 7-7 8.5C8 19 5 16 5 12V6zM12 3.5V20.5" />,
  package: <path d="M12 3.5 20 8v8l-8 4.5L4 16V8zM4 8l8 4.5M20 8l-8 4.5M12 12.5v8" />,
  layers: <path d="M12 3.5 20.5 8 12 12.5 3.5 8zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />,
  zap: <path d="M13.5 3 5.5 13.5H11L10.5 21 18.5 10.5H13z" />
};

const DEFAULT_ITEMS: IconDockItem[] = [
  { id: 'terminal', label: 'Terminal', icon: 'terminal', color: '#e4e4e7' },
  { id: 'editor', label: 'Editor', icon: 'code', color: '#5aa9f8' },
  { id: 'git', label: 'Git', icon: 'git', color: '#f0703c' },
  { id: 'database', label: 'Database', icon: 'database', color: '#34d399' },
  { id: 'cloud', label: 'Cloud', icon: 'cloud', color: '#7cc4ff' },
  { id: 'design', label: 'Design', icon: 'palette', color: '#f472b6' },
  { id: 'ai', label: 'AI Studio', icon: 'sparkles', color: '#a78bfa' },
  { id: 'display', label: 'Display', icon: 'monitor', color: '#fbbf24' },
  { id: 'security', label: 'Security', icon: 'shield', color: '#f87171', dividerBefore: true }
];

const Glyph = ({ name, className = '' }: { name: IconDockIcon; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={className}
  >
    {GLYPHS[name] || GLYPHS.terminal}
  </svg>
);

const IconDock: React.FC<IconDockProps> = ({
  items = DEFAULT_ITEMS,
  labels = false,
  activeId = '',
  size = 60,
  showTooltips = true,
  onSelect,
  className = ''
}) => {
  const dockRef = useRef<HTMLDivElement | null>(null);
  const blobRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const motion = useRef({
    x: 0,
    width: 0,
    velocity: 0,
    targetX: 0,
    targetWidth: 0,
    visible: false,
    raf: 0
  });
  const [hoveredId, setHoveredId] = useState('');
  const [pickedId, setPickedId] = useState('');
  const targetIndexRef = useRef(-1);

  const currentId = activeId || pickedId;
  const targetId = hoveredId || currentId;
  const targetIndex = items.findIndex(item => item.id === targetId);

  useEffect(() => {
    targetIndexRef.current = targetIndex;
  }, [targetIndex]);

  useLayoutEffect(() => {
    const blob = blobRef.current;
    const state = motion.current;
    const element = targetIndex >= 0 ? itemRefs.current[targetIndex] : null;
    if (!blob) return;
    if (!element) {
      blob.style.opacity = '0';
      state.visible = false;
      return;
    }
    if (state.visible) return;
    state.x = element.offsetLeft;
    state.width = element.offsetWidth;
    state.targetX = state.x;
    state.targetWidth = state.width;
    state.velocity = 0;
    state.visible = true;
    blob.style.opacity = '1';
    blob.style.top = `${element.offsetTop}px`;
    blob.style.height = `${element.offsetHeight}px`;
    blob.style.width = `${state.width}px`;
    blob.style.transform = `translate3d(${state.x}px, 0, 0)`;
  }, [targetIndex, items, labels, size]);

  useEffect(() => {
    const state = motion.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = performance.now();

    const loop = (now: number) => {
      const blob = blobRef.current;
      const element = targetIndexRef.current >= 0 ? itemRefs.current[targetIndexRef.current] : null;
      if (blob) {
        if (!element) {
          blob.style.opacity = '0';
          state.visible = false;
        } else {
          state.targetX = element.offsetLeft;
          state.targetWidth = element.offsetWidth;
          if (!state.visible) {
            state.x = state.targetX;
            state.width = state.targetWidth;
            state.velocity = 0;
            state.visible = true;
          }

          blob.style.opacity = '1';
          blob.style.height = `${element.offsetHeight}px`;
          blob.style.top = `${element.offsetTop}px`;

          if (reduceMotion) {
            blob.style.width = `${state.targetWidth}px`;
            blob.style.transform = `translate3d(${state.targetX}px, 0, 0)`;
          } else {
            const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
            last = now;

            const acceleration = 190 * (state.targetX - state.x) - 24 * state.velocity;
            state.velocity += acceleration * dt;
            state.x += state.velocity * dt;
            state.width += (state.targetWidth - state.width) * Math.min(1, dt * 16);

            const pour = Math.min(30, Math.abs(state.velocity) * 0.045);
            blob.style.width = `${state.width + pour}px`;
            blob.style.transform = `translate3d(${state.x - pour / 2}px, 0, 0)`;
          }
        }
      }
      state.raf = requestAnimationFrame(loop);
    };

    state.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(state.raf);
  }, []);

  return (
    <div
      ref={dockRef}
      className={`relative inline-flex max-w-full items-center border border-[#232327] bg-[#131316] shadow-[0_24px_60px_rgb(0_0_0/0.5),inset_0_1px_0_rgb(255_255_255/0.04)] ${
        labels ? 'gap-1 rounded-full p-3' : 'gap-3 rounded-[28px] p-[14px]'
      }${className ? ` ${className}` : ''}`}
      role="toolbar"
      aria-label="App dock"
      onPointerLeave={() => setHoveredId('')}
    >
      <span
        ref={blobRef}
        className={`pointer-events-none absolute top-0 left-0 z-0 w-0 border border-[#45454f] bg-[linear-gradient(140deg,#3a3a44_0%,#26262c_62%,#202026_100%)] opacity-0 shadow-[0_10px_26px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.07)] transition-opacity duration-200 will-change-[transform,width] ${
          labels ? 'rounded-full' : 'rounded-[18px]'
        }`}
        aria-hidden="true"
      />
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {item.dividerBefore ? (
            <span
              className="relative z-[1] mx-0.5 w-px flex-none self-center bg-[#2f2f36]"
              style={{ height: Math.round(size * 0.44) }}
              aria-hidden="true"
            />
          ) : null}
          <button
            ref={node => {
              itemRefs.current[index] = node;
            }}
            type="button"
            className={
              labels
                ? 'relative z-[1] inline-flex flex-none items-center gap-[9px] rounded-full border border-transparent bg-transparent px-4 py-2.5 text-[#c8c8d1] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0a63c] data-[lit=true]:text-white'
                : 'relative z-[1] inline-flex shrink items-center justify-center rounded-[18px] border border-transparent bg-[#1c1c20] text-[#a9a9b3] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f0a63c] data-[lit=true]:bg-transparent data-[lit=true]:text-white'
            }
            data-lit={item.id === targetId}
            aria-pressed={item.id === currentId}
            aria-label={item.label}
            title={showTooltips ? item.label : undefined}
            style={labels ? undefined : { width: size, height: size, flex: `0 1 ${size}px`, minWidth: 36 }}
            onPointerEnter={() => setHoveredId(item.id)}
            onFocus={() => setHoveredId(item.id)}
            onBlur={() => setHoveredId('')}
            onClick={() => {
              setPickedId(item.id);
              onSelect?.(item);
            }}
          >
            <span
              className="inline-flex"
              style={{
                color: item.color || 'currentColor',
                width: labels ? 19 : '42%',
                height: labels ? 19 : '42%'
              }}
            >
              <Glyph name={item.icon || 'terminal'} className="h-full w-full" />
            </span>
            {labels ? (
              <span className="text-sm font-medium tracking-[-0.1px] whitespace-nowrap">{item.label}</span>
            ) : null}
          </button>
        </Fragment>
      ))}
    </div>
  );
};

export default IconDock;
