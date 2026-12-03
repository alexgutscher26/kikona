'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

import './ThinkingOrbs.css';

type OrbState =
  | 'working'
  | 'searching'
  | 'solving'
  | 'listening'
  | 'connecting'
  | 'composing'
  | 'breathing'
  | 'weaving'
  | 'shaping';

interface Dot {
  x: number;
  y: number;
  z: number;
  r: number;
  a: number;
}

interface Line {
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  z2: number;
  a: number;
}

interface Scene {
  dots: Dot[];
  lines: Line[];
}

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const fibonacci = (index: number, total: number): [number, number, number] => {
  const y = 1 - (2 * (index + 0.5)) / total;
  const radius = Math.sqrt(Math.max(0, 1 - y * y));
  const angle = index * GOLDEN;
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
};

const hash = (value: number) => {
  const result = Math.sin(value * 12.9898) * 43758.5453;
  return result - Math.floor(result);
};

/** Dots on four tilted rings that wheel around the centre. */
const orbits = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const rings = 3;
  const tilts = [0.15, 1.05, -1.05];
  const per = Math.max(10, Math.round(count / rings));

  for (let ring = 0; ring < rings; ring += 1) {
    const radius = 0.58 - ring * 0.06;
    const tilt = tilts[ring];
    const spin = time * (0.42 + ring * 0.09) + ring * 0.7;

    for (let index = 0; index < per; index += 1) {
      const angle = (index / per) * TAU;
      const x = Math.cos(angle) * radius;
      const flat = Math.sin(angle) * radius;
      const y = flat * Math.cos(tilt);
      const z = flat * Math.sin(tilt);
      dots.push({
        x: x * Math.cos(spin) - z * Math.sin(spin),
        y,
        z: x * Math.sin(spin) + z * Math.cos(spin),
        r: 0.019,
        a: 1
      });
    }
  }

  return { dots, lines: [] };
};

/** A wire globe of latitude rings with a scan band running over it. */
const globe = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const rings = 11;
  const per = Math.max(6, Math.round(count / rings));
  const scan = Math.sin(time * 0.9) * 0.62;

  for (let ring = 0; ring < rings; ring += 1) {
    const lat = -1 + (2 * (ring + 0.5)) / rings;
    const radius = Math.sqrt(Math.max(0.001, 1 - lat * lat));
    const lons = Math.max(4, Math.round(per * radius));

    for (let index = 0; index < lons; index += 1) {
      const angle = (index / lons) * TAU + time * 0.22;
      const boost = Math.abs(lat - scan) < 0.1 ? 1 : 0.34;
      dots.push({
        x: Math.cos(angle) * radius * 0.62,
        y: lat * 0.62,
        z: Math.sin(angle) * radius * 0.62,
        r: 0.017,
        a: boost
      });
    }
  }

  return { dots, lines: [] };
};

/** A sphere packed into patches, one band of it turning like a puzzle. */
const rubik = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const rows = Math.max(6, Math.round(Math.sqrt(count * 0.62)));
  const cols = Math.max(8, Math.round(count / rows));
  const turn = Math.floor(time * 0.9) * (TAU / 4);

  for (let row = 0; row < rows; row += 1) {
    const phi = -Math.PI / 2 + ((row + 0.5) / rows) * Math.PI;
    for (let col = 0; col < cols; col += 1) {
      const band = Math.abs(phi) < Math.PI / rows;
      const theta = (col / cols) * TAU + (band ? turn : 0);
      const depth = Math.cos(phi);
      const patch = (row * 3 + col) % 4 === 0 ? 0.92 : 1;
      dots.push({
        x: Math.cos(theta) * depth * 0.6 * patch,
        y: Math.sin(phi) * 0.6 * patch,
        z: Math.sin(theta) * depth * 0.6 * patch,
        r: 0.016 * patch,
        a: band ? 1 : 0.7
      });
    }
  }

  return { dots, lines: [] };
};

/** A sphere of latitude rings whose radius swells and falls with the voice. */
const listening = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const rings = 10;
  const per = Math.max(8, Math.round(count / rings));

  for (let ring = 0; ring < rings; ring += 1) {
    const lat = -1 + (2 * (ring + 0.5)) / rings;
    const radius = Math.sqrt(Math.max(0.001, 1 - lat * lat));
    const wobble = 1 + Math.sin(lat * 3.2 - time * 2.6) * 0.14;
    const lons = Math.max(6, Math.round(per * radius));

    for (let index = 0; index < lons; index += 1) {
      const angle = (index / lons) * TAU + time * 0.18;
      const swell = 1 + 0.1 * Math.sin(angle * 3 + time * 1.7);
      const reach = 0.6 * wobble * swell;
      dots.push({
        x: Math.cos(angle) * radius * reach,
        y: lat * 0.6 * wobble,
        z: Math.sin(angle) * radius * reach,
        r: 0.016,
        a: 0.85
      });
    }
  }

  return { dots, lines: [] };
};

/** Loose nodes tied by short links, with signals running between them. */
const connecting = (time: number, count: number): Scene => {
  const nodes = Math.max(12, Math.round(count / 8));
  const points: [number, number, number][] = [];

  for (let index = 0; index < nodes; index += 1) {
    const [x, y, z] = fibonacci(index, nodes);
    const breathe = 0.62 + 0.05 * Math.sin(time * 0.9 + index * 1.7);
    points.push([x * breathe, y * breathe, z * breathe]);
  }

  const dots: Dot[] = points.map(([x, y, z]) => ({ x, y, z, r: 0.019, a: 1 }));
  const lines: Line[] = [];

  for (let first = 0; first < points.length; first += 1) {
    for (let second = first + 1; second < points.length; second += 1) {
      const [ax, ay, az] = points[first];
      const [bx, by, bz] = points[second];
      const gap = Math.hypot(ax - bx, ay - by, az - bz);
      if (gap < 0.52) {
        lines.push({ x1: ax, y1: ay, z1: az, x2: bx, y2: by, z2: bz, a: 1 - gap / 0.52 });
      }
    }
  }

  for (let signal = 0; signal < 3; signal += 1) {
    const step = time * 0.55 + signal * 7.31;
    const seed = Math.floor(step);
    const from = Math.floor(hash(seed) * nodes);
    const to = Math.floor(hash(seed + 1.7) * nodes);
    const travel = step % 1;
    const [ax, ay, az] = points[from];
    const [bx, by, bz] = points[to];
    dots.push({
      x: ax + (bx - ax) * travel,
      y: ay + (by - ay) * travel,
      z: az + (bz - az) * travel,
      r: 0.028,
      a: 1
    });
  }

  return { dots, lines };
};

/** Two strands twisting through each other. */
const weaving = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const per = Math.max(10, Math.round(count / 2));

  for (let strand = 0; strand < 2; strand += 1) {
    for (let index = 0; index < per; index += 1) {
      const along = index / (per - 1);
      const angle = along * TAU * 2.2 + time * 0.9 + strand * Math.PI;
      const radius = 0.34 + 0.04 * Math.sin(angle * 2);
      dots.push({
        x: Math.cos(angle) * radius,
        y: (along - 0.5) * 1.15,
        z: Math.sin(angle) * radius,
        r: 0.02,
        a: 0.9
      });
    }
  }

  return { dots, lines: [] };
};

/** A rippling band that turns edge on as it goes. */
const composing = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const segments = Math.max(12, Math.round(count / 5));

  for (let index = 0; index < segments; index += 1) {
    const angle = (index / segments) * TAU;
    const radius = 0.5 + 0.05 * Math.sin(angle * 2 + time);
    const cx = Math.cos(angle) * radius;
    const cy = Math.sin(angle) * radius * 0.92;
    const cz = Math.sin(angle * 2 + time * 1.2) * 0.14;
    const width = 0.045 + 0.02 * Math.sin(angle * 3 - time * 2);

    for (let lane = 0; lane < 5; lane += 1) {
      dots.push({ x: cx, y: cy + (lane - 2) * width, z: cz, r: 0.015, a: 0.5 + lane * 0.1 });
    }
  }

  return { dots, lines: [] };
};

/** One slow ring that opens and settles. */
const breathing = (time: number, count: number): Scene => {
  const dots: Dot[] = [];
  const breathe = 1 + Math.sin(time * 0.8) * 0.07;

  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * TAU;
    const thickness = index % 11 === 0 ? 0.05 : 0;
    const radius = (0.56 + thickness) * breathe;
    dots.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.3,
      z: Math.sin(angle) * radius,
      r: 0.017,
      a: 0.85
    });
  }

  return { dots, lines: [] };
};

/** A sphere whose skin drifts in and out in slow noise. */
const shaping = (time: number, count: number): Scene => {
  const dots: Dot[] = [];

  for (let index = 0; index < count; index += 1) {
    const [x, y, z] = fibonacci(index, count);
    const noise = Math.sin(x * 4.1 + time * 1.3) * Math.cos(y * 3.7 - time * 0.9) * Math.sin(z * 4.9 + time * 1.7);
    const radius = 0.6 + noise * 0.11;
    dots.push({ x: x * radius, y: y * radius, z: z * radius, r: 0.016, a: 0.7 + Math.abs(noise) * 0.3 });
  }

  return { dots, lines: [] };
};

const SHAPES: Record<OrbState, (time: number, count: number) => Scene> = {
  working: orbits,
  searching: globe,
  solving: rubik,
  listening,
  connecting,
  composing,
  breathing,
  weaving,
  shaping
};

const parseTone = (raw: string) => {
  const hex = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const value =
      hex[1].length === 3
        ? hex[1]
            .split('')
            .map(char => char + char)
            .join('')
        : hex[1];
    return `${parseInt(value.slice(0, 2), 16)}, ${parseInt(value.slice(2, 4), 16)}, ${parseInt(value.slice(4, 6), 16)}`;
  }
  const rgb = raw.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  return rgb ? `${Math.round(+rgb[1])}, ${Math.round(+rgb[2])}, ${Math.round(+rgb[3])}` : '244, 241, 250';
};

interface ThinkingOrbsProps {
  state?: OrbState;
  size?: number;
  speed?: number;
  dots?: number;
  dotSize?: number;
  color?: string;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Thought-orb loading indicators for AI interfaces.
 *
 * Every state is a hand-tuned arrangement of the same dots: four wheels that orbit the centre while
 * working, a scanning globe while searching, a turning patch sphere while solving, a swelling sphere
 * while listening, a linked web with travelling signals while connecting, a rippling band while
 * composing, two twisting strands while weaving, one opening ring while breathing and a drifting
 * skin while shaping.
 */
const ThinkingOrbs = ({
  state = 'working',
  size = 64,
  speed = 1,
  dots = 207,
  dotSize = 1,
  color = '',
  paused = false,
  className = '',
  style
}: ThinkingOrbsProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const configRef = useRef({ state, size, speed, dots, dotSize, color, paused });
  configRef.current = { state, size, speed, dots, dotSize, color, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);

    let tone = parseTone(configRef.current.color || getComputedStyle(canvas).color);

    const draw = (time: number) => {
      const { state: mode, speed: pace, dots: amount, dotSize: weight, size: extent } = configRef.current;
      const adjusted = time * pace;
      const shape = SHAPES[mode] || SHAPES.working;
      const scene = shape(adjusted, Math.max(24, amount));

      const yaw = adjusted * 0.45;
      const pitch = -0.32 + Math.sin(adjusted * 0.35) * 0.16;
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const centre = extent / 2;
      const span = extent * 0.6;

      const project = (x: number, y: number, z: number) => {
        const turnedX = x * cosYaw - z * sinYaw;
        const turnedZ = x * sinYaw + z * cosYaw;
        const turnedY = y * cosPitch - turnedZ * sinPitch;
        const depth = y * sinPitch + turnedZ * cosPitch;
        const perspective = 1 / (1 - depth * 0.24);
        return { x: centre + turnedX * span * perspective, y: centre + turnedY * span * perspective, z: depth };
      };

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, extent, extent);

      if (scene.lines.length) {
        ctx.lineWidth = Math.max(0.5, extent * 0.008);
        for (const line of scene.lines) {
          const start = project(line.x1, line.y1, line.z1);
          const end = project(line.x2, line.y2, line.z2);
          const depth = (start.z + end.z) / 2;
          const alpha = line.a * (0.16 + 0.34 * ((depth + 1) / 2));
          ctx.strokeStyle = `rgba(${tone}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.stroke();
        }
      }

      const ordered = scene.dots
        .map(dot => {
          const point = project(dot.x, dot.y, dot.z);
          return { ...point, radius: dot.r, alpha: dot.a };
        })
        .sort((first, second) => first.z - second.z);

      for (const dot of ordered) {
        const depth = (dot.z + 1) / 2;
        const alpha = Math.min(1, dot.alpha * (0.32 + 0.68 * depth));
        const radius = Math.max(0.4, dot.radius * extent * weight * (0.7 + 0.55 * depth));
        ctx.fillStyle = `rgba(${tone}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, TAU);
        ctx.fill();
      }
    };

    let frame = 0;
    let last = performance.now();
    let stillFrames = 0;
    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!configRef.current.paused && !reduced) timeRef.current += delta;
      stillFrames += 1;
      // The text colour follows the theme, and a static frame still has to answer a theme switch.
      if (stillFrames % 60 === 0) tone = parseTone(configRef.current.color || getComputedStyle(canvas).color);
      if (!reduced || stillFrames % 10 === 0) draw(timeRef.current);
      frame = requestAnimationFrame(tick);
    };

    draw(timeRef.current);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [size]);

  return (
    <span
      className={`thinking-orbs${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size, ...style }}
      data-state={state}
      role="img"
      aria-label={`Thinking orb, ${state}`}
    >
      <canvas
        ref={canvasRef}
        className="thinking-orbs__canvas"
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    </span>
  );
};

export default ThinkingOrbs;
