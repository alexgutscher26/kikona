'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

const ROOT = 'relative h-full w-full overflow-hidden';
const CANVAS = 'pointer-events-none absolute inset-0 block h-full w-full';

interface MeteorsProps {
  number?: number;
  color?: string;
  angle?: number;
  length?: number;
  size?: number;
  duration?: number;
  opacity?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface Meteor {
  x: number;
  y: number;
  length: number;
  size: number;
  alpha: number;
  speed: number;
}

const toRgba = (color: string, alpha: number) => {
  const value = String(color).trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const raw = hex[1].length === 3 ? hex[1].replace(/./g, digit => digit + digit) : hex[1];
    const [r, g, b] = [0, 2, 4].map(index => parseInt(raw.slice(index, index + 2), 16));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return alpha >= 1 ? value : 'transparent';
};

const Meteors = ({
  number = 12,
  color = '#ffffff',
  angle = 215,
  length = 120,
  size = 1,
  duration = 6,
  opacity = 1,
  paused = false,
  className = '',
  style
}: MeteorsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<{ rebuild: () => void; wake: () => void } | null>(null);
  const settingsRef = useRef({ number, color, angle, length, size, duration, opacity, paused });
  settingsRef.current = { number, color, angle, length, size, duration, opacity, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const view = { width: 1, height: 1, ratio: 1 };
    let meteors: Meteor[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;

    const direction = () => {
      const radians = (settingsRef.current.angle * Math.PI) / 180;
      return { dx: Math.sin(radians), dy: -Math.cos(radians) };
    };

    const makeMeteor = (initial: boolean): Meteor => {
      const s = settingsRef.current;
      const { dx, dy } = direction();
      const back = (Math.hypot(view.width, view.height) + s.length) * (0.3 + Math.random() * 0.5);
      const startX = Math.random() * view.width;
      const startY = Math.random() * view.height;
      return {
        x: initial ? startX : startX - dx * back,
        y: initial ? startY : startY - dy * back,
        length: s.length * (0.6 + Math.random() * 0.8),
        size: s.size * (0.7 + Math.random() * 0.8),
        alpha: 0.55 + Math.random() * 0.45,
        speed: ((view.height + Math.abs(view.width * dx)) / Math.max(0.2, s.duration)) * (0.7 + Math.random() * 0.6)
      };
    };

    const rebuild = () => {
      const count = Math.max(0, Math.round(settingsRef.current.number));
      meteors = Array.from({ length: count }, () => makeMeteor(true));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      view.width = Math.max(1, Math.round(rect.width));
      view.height = Math.max(1, Math.round(rect.height));
      view.ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(view.width * view.ratio);
      canvas.height = Math.round(view.height * view.ratio);
      rebuild();
      if (reduced) {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const draw = () => {
      const s = settingsRef.current;
      const { dx, dy } = direction();
      context.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      context.clearRect(0, 0, view.width, view.height);
      context.lineCap = 'round';
      for (const meteor of meteors) {
        const tailX = meteor.x - dx * meteor.length;
        const tailY = meteor.y - dy * meteor.length;
        const gradient = context.createLinearGradient(tailX, tailY, meteor.x, meteor.y);
        gradient.addColorStop(0, toRgba(s.color, 0));
        gradient.addColorStop(1, toRgba(s.color, 1));
        const base = Math.max(0, Math.min(1, s.opacity)) * meteor.alpha;
        context.strokeStyle = gradient;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(meteor.x, meteor.y);
        context.globalAlpha = base * 0.28;
        context.lineWidth = meteor.size * 3.4;
        context.stroke();
        context.globalAlpha = base;
        context.lineWidth = meteor.size;
        context.stroke();
        context.fillStyle = toRgba(s.color, 1);
        context.beginPath();
        context.arc(meteor.x, meteor.y, Math.max(0.9, meteor.size * 1.1), 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const step = (dt: number) => {
      const { dx, dy } = direction();
      const pad = settingsRef.current.length + 60;
      for (let index = 0; index < meteors.length; index += 1) {
        const meteor = meteors[index];
        meteor.x += dx * meteor.speed * dt;
        meteor.y += dy * meteor.speed * dt;
        if (meteor.x < -pad || meteor.x > view.width + pad || meteor.y < -pad || meteor.y > view.height + pad) {
          meteors[index] = makeMeteor(false);
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || settingsRef.current.paused) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (reduced || raf || !visible || document.hidden || settingsRef.current.paused) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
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
    wake();

    engineRef.current = {
      rebuild: () => {
        rebuild();
        if (reduced) draw();
        wake();
      },
      wake
    };

    return () => {
      cancelAnimationFrame(raf);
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
  }, [number, angle, length, size, duration]);

  useEffect(() => {
    engineRef.current?.wake();
  }, [paused, opacity, color]);

  return (
    <div className={`${ROOT} ${className}`.trim()} style={style}>
      <canvas ref={canvasRef} className={CANVAS} aria-hidden="true" />
    </div>
  );
};

export default Meteors;
