'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

const ROOT = 'relative h-full w-full overflow-hidden';
const CANVAS = 'pointer-events-none absolute inset-0 block h-full w-full';

interface FlickeringGridProps {
  squareSize?: number;
  gap?: number;
  color?: string;
  flickerChance?: number;
  interval?: number;
  speed?: number;
  maxOpacity?: number;
  opacity?: number;
  paused?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
}

const FlickeringGrid = ({
  squareSize = 4,
  gap = 6,
  color = 'currentColor',
  flickerChance = 0.3,
  interval = 260,
  speed = 1,
  maxOpacity = 0.5,
  opacity = 1,
  paused = false,
  dpr,
  className = '',
  style
}: FlickeringGridProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<{ rebuild: () => void; refresh: () => void; wake: () => void } | null>(null);
  const settingsRef = useRef({
    squareSize,
    gap,
    color,
    flickerChance,
    interval,
    speed,
    maxOpacity,
    opacity,
    paused,
    dpr
  });
  settingsRef.current = {
    squareSize,
    gap,
    color,
    flickerChance,
    interval,
    speed,
    maxOpacity,
    opacity,
    paused,
    dpr
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const view = { width: 1, height: 1, ratio: 1, cell: 1, cols: 0, rows: 0, left: 0, top: 0 };
    let current = new Float32Array(0);
    let target = new Float32Array(0);
    let ink = '#ffffff';
    let raf = 0;
    let last = 0;
    let timer = 0;
    let visible = true;

    const resolveInk = () => {
      const value = settingsRef.current.color;
      ink = value === 'currentColor' ? window.getComputedStyle(canvas).color || '#ffffff' : value;
    };

    const draw = () => {
      const s = settingsRef.current;
      context.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      context.clearRect(0, 0, view.width, view.height);
      context.fillStyle = ink;
      const size = Math.max(1, s.squareSize);
      const pass = Math.max(0, Math.min(1, s.opacity));
      for (let row = 0; row < view.rows; row += 1) {
        for (let col = 0; col < view.cols; col += 1) {
          const index = row * view.cols + col;
          const alpha = current[index] * pass;
          if (alpha < 0.004) continue;
          context.globalAlpha = Math.min(1, alpha);
          context.fillRect(view.left + col * view.cell, view.top + row * view.cell, size, size);
        }
      }
      context.globalAlpha = 1;
    };

    const retarget = () => {
      const s = settingsRef.current;
      const total = current.length;
      if (!total) return;
      const changes = Math.max(1, Math.round(total * Math.max(0, Math.min(1, s.flickerChance))));
      for (let count = 0; count < changes; count += 1) {
        const index = Math.floor(Math.random() * total);
        target[index] = Math.random() * Math.max(0, s.maxOpacity);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || settingsRef.current.paused) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      const ease = 1 - Math.exp(-dt * 5 * Math.max(0.05, settingsRef.current.speed));
      for (let index = 0; index < current.length; index += 1) {
        current[index] += (target[index] - current[index]) * ease;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (reduced || raf || !visible || document.hidden || settingsRef.current.paused) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (reduced) return;
      timer = window.setTimeout(
        () => {
          if (!document.hidden && !settingsRef.current.paused) {
            retarget();
            wake();
          }
          schedule();
        },
        Math.max(60, settingsRef.current.interval)
      );
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const s = settingsRef.current;
      view.width = Math.max(1, Math.round(rect.width));
      view.height = Math.max(1, Math.round(rect.height));
      view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
      view.cell = Math.max(1, s.squareSize) + Math.max(0, s.gap);
      view.cols = Math.max(1, Math.ceil((view.width + s.gap) / view.cell));
      view.rows = Math.max(1, Math.ceil((view.height + s.gap) / view.cell));
      view.left = (view.width - (view.cols * view.cell - s.gap)) / 2;
      view.top = (view.height - (view.rows * view.cell - s.gap)) / 2;
      canvas.width = Math.round(view.width * view.ratio);
      canvas.height = Math.round(view.height * view.ratio);
      current = new Float32Array(view.cols * view.rows);
      target = new Float32Array(view.cols * view.rows);
      if (reduced) {
        current.fill(Math.max(0, s.maxOpacity) * 0.55);
        target.set(current);
      } else {
        for (let index = 0; index < target.length; index += 1)
          target[index] = Math.random() * Math.max(0, s.maxOpacity);
      }
      resolveInk();
      draw();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      wake();
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    visibilityObserver.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    schedule();
    wake();

    engineRef.current = {
      rebuild: () => {
        resize();
        wake();
      },
      refresh: () => {
        resolveInk();
        draw();
      },
      wake
    };

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.rebuild();
  }, [squareSize, gap, dpr]);

  useEffect(() => {
    engineRef.current?.refresh();
  }, [color, maxOpacity]);

  useEffect(() => {
    engineRef.current?.wake();
  }, [paused, opacity, speed, flickerChance, interval]);

  return (
    <div className={`${ROOT} ${className}`.trim()} style={style}>
      <canvas ref={canvasRef} className={CANVAS} aria-hidden="true" />
    </div>
  );
};

export default FlickeringGrid;
