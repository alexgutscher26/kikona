'use client';

import { useEffect, useMemo, useRef, type CSSProperties } from 'react';

const TYPES = [
  'clover',
  'flower',
  'star',
  'ghost',
  'mech',
  'circle',
  'hexagon',
  'square',
  'triangle',
  'blob',
  'drop',
  'droid',
  'alien',
  'cat',
  'cloud',
  'pill',
  'pebble',
  'puddle'
];

const UNIT = 96;
const INK = '#1b1426';

export type BotAvatarType = (typeof TYPES)[number];
export type BotAvatarState = 'idle' | 'working' | 'sleeping';
export type BotAvatarShading = 'fabric' | 'plastic' | 'flat';

export interface BotAvatarProps {
  type?: BotAvatarType;
  state?: BotAvatarState;
  size?: number;
  color?: string;
  shading?: BotAvatarShading;
  speed?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

type Palette = { base: string; high: string; shade: string; edge: string; fuzz: string; blush: string };

type BotGeometry = {
  body: Path2D;
  eyes: { y: number; spread: number; rx?: number; ry?: number };
  decor?: (ctx: CanvasRenderingContext2D) => void;
  outline: { x: number; y: number; angle: number }[];
  speckles: { x: number; y: number; r: number; a: number }[];
};

type BotShape = {
  path: (seed?: number) => Path2D;
  eyes: BotGeometry['eyes'];
  decor?: (ctx: CanvasRenderingContext2D) => void;
};
const OUTLINE_SAMPLES = 220;

/* ------------------------------------------------------------------ colours */

const hexToRgb = hex => {
  const value = String(hex).trim().replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map(char => char + char)
          .join('')
      : value.padEnd(6, '0').slice(0, 6);
  const number = parseInt(full, 16);
  if (Number.isNaN(number)) return { r: 198, g: 181, b: 255 };
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
};

const mix = (rgb, target, amount) =>
  `rgb(${Math.round(rgb.r + (target.r - rgb.r) * amount)} ${Math.round(
    rgb.g + (target.g - rgb.g) * amount
  )} ${Math.round(rgb.b + (target.b - rgb.b) * amount)})`;

const LIGHT = { r: 255, g: 255, b: 255 };
const DARK = { r: 22, g: 14, b: 34 };

/* ----------------------------------------------------------------- geometry */

const quickRandom = seed => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const hash = value => {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
};

const ellipse = (cx, cy, rx, ry, path = new Path2D()) => {
  path.moveTo(cx + rx, cy);
  path.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  return path;
};

const roundedRect = (x, y, width, height, radius, path = new Path2D()) => {
  const r = Math.min(radius, width / 2, height / 2);
  path.moveTo(x + r, y);
  path.lineTo(x + width - r, y);
  path.quadraticCurveTo(x + width, y, x + width, y + r);
  path.lineTo(x + width, y + height - r);
  path.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  path.lineTo(x + r, y + height);
  path.quadraticCurveTo(x, y + height, x, y + height - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  path.closePath();
  return path;
};

const regularPoints = (sides, radius, rotation = -Math.PI / 2) =>
  Array.from({ length: sides }, (_, index) => {
    const angle = rotation + (index / sides) * Math.PI * 2;
    return [48 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
  });

const starPoints = (outer, inner, points = 5) =>
  Array.from({ length: points * 2 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (index / (points * 2)) * Math.PI * 2;
    return [48 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
  });

// Rounds each vertex of a polygon in the path itself, so every later pass sees one silhouette.
const roundedPolygon = (points, radius) => {
  const path = new Path2D();
  const vertices = points.map((point, index) => {
    const previous = points[(index - 1 + points.length) % points.length];
    const next = points[(index + 1) % points.length];
    const back = [previous[0] - point[0], previous[1] - point[1]];
    const forward = [next[0] - point[0], next[1] - point[1]];
    const backLength = Math.hypot(back[0], back[1]);
    const forwardLength = Math.hypot(forward[0], forward[1]);
    const cut = Math.min(radius, backLength * 0.45, forwardLength * 0.45);
    return {
      point,
      start: [point[0] + (back[0] / backLength) * cut, point[1] + (back[1] / backLength) * cut],
      end: [point[0] + (forward[0] / forwardLength) * cut, point[1] + (forward[1] / forwardLength) * cut]
    };
  });

  path.moveTo(vertices[0].start[0], vertices[0].start[1]);
  vertices.forEach((vertex, index) => {
    path.quadraticCurveTo(vertex.point[0], vertex.point[1], vertex.end[0], vertex.end[1]);
    const next = vertices[(index + 1) % vertices.length];
    path.lineTo(next.start[0], next.start[1]);
  });
  path.closePath();
  return path;
};

const blob = (seed, { cx = 48, cy = 50, rx = 31, ry = 30, wobble = 0.1, points = 16 } = {}) => {
  const random = quickRandom(seed);
  const nodes = Array.from({ length: points }, (_, index) => {
    const angle = (index / points) * Math.PI * 2;
    const scale = 1 + (random() - 0.5) * 2 * wobble;
    return [cx + Math.cos(angle) * rx * scale, cy + Math.sin(angle) * ry * scale];
  });

  const path = new Path2D();
  const first = nodes[0];
  const last = nodes[points - 1];
  path.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
  nodes.forEach((node, index) => {
    const next = nodes[(index + 1) % points];
    path.quadraticCurveTo(node[0], node[1], (node[0] + next[0]) / 2, (node[1] + next[1]) / 2);
  });
  path.closePath();
  return path;
};

const ghostPath = () => {
  const path = new Path2D();
  path.moveTo(17, 72);
  path.lineTo(17, 48);
  path.bezierCurveTo(17, 22, 79, 22, 79, 48);
  path.lineTo(79, 72);
  path.quadraticCurveTo(72, 80, 66, 72);
  path.quadraticCurveTo(57, 64, 48, 72);
  path.quadraticCurveTo(39, 80, 30, 72);
  path.quadraticCurveTo(24, 64, 17, 72);
  path.closePath();
  return path;
};

const dropPath = () => {
  const path = new Path2D();
  path.moveTo(48, 13);
  path.bezierCurveTo(62, 30, 80, 41, 80, 55);
  path.bezierCurveTo(80, 70, 66, 79, 48, 79);
  path.bezierCurveTo(30, 79, 16, 70, 16, 55);
  path.bezierCurveTo(16, 41, 34, 30, 48, 13);
  path.closePath();
  return path;
};

const alienPath = () => {
  const path = new Path2D();
  path.moveTo(48, 16);
  path.bezierCurveTo(71, 16, 82, 33, 80, 51);
  path.bezierCurveTo(78, 71, 64, 80, 48, 80);
  path.bezierCurveTo(32, 80, 18, 71, 16, 51);
  path.bezierCurveTo(14, 33, 25, 16, 48, 16);
  path.closePath();
  return path;
};

// One contour: ear, skull, ear, notch. Separate ear subpaths left a hairline where they crossed the head.
const catPath = () => {
  const path = new Path2D();
  path.moveTo(23, 13);
  path.lineTo(30, 36);
  path.ellipse(48, 53, 27, 26, 0, -2.366, -0.775, true);
  path.lineTo(73, 13);
  path.lineTo(48, 27);
  path.closePath();
  return path;
};

const cloudPath = () => {
  const path = ellipse(31, 44, 14, 13);
  path.addPath(ellipse(48, 37, 17, 15));
  path.addPath(ellipse(65, 45, 13, 12));
  path.addPath(roundedRect(21, 45, 54, 22, 11));
  return path;
};

const flowerPath = () => {
  const path = new Path2D();
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2 - Math.PI / 2;
    path.addPath(ellipse(48 + Math.cos(angle) * 16, 50 + Math.sin(angle) * 16, 12.5, 12.5));
  }
  path.addPath(ellipse(48, 50, 18, 18));
  return path;
};

const cloverPath = () => {
  const path = new Path2D();
  [
    [36, 39],
    [60, 39],
    [36, 62],
    [60, 62]
  ].forEach(([x, y]) => path.addPath(ellipse(x, y, 15, 15)));
  path.addPath(ellipse(48, 50, 14, 14));
  return path;
};

const droidPath = () => roundedRect(22, 27, 52, 49, 13);

const GEOMETRY: Record<string, BotShape> = {
  circle: { path: () => ellipse(48, 50, 31, 31), eyes: { y: 47, spread: 10.5 } },
  square: { path: () => roundedRect(17, 19, 62, 62, 20), eyes: { y: 46, spread: 10.5 } },
  triangle: {
    path: () =>
      roundedPolygon(
        [
          [48, 15],
          [81, 74],
          [15, 74]
        ],
        13
      ),
    eyes: { y: 57, spread: 9.5, rx: 5.4, ry: 6.6 }
  },
  hexagon: { path: () => roundedPolygon(regularPoints(6, 32, 0), 9), eyes: { y: 47, spread: 10.5 } },
  star: {
    path: () => roundedPolygon(starPoints(34, 16), 8),
    eyes: { y: 50, spread: 9.5, rx: 5.4, ry: 6.6 }
  },
  flower: { path: flowerPath, eyes: { y: 47, spread: 10.5 } },
  clover: { path: cloverPath, eyes: { y: 47, spread: 10.5 } },
  ghost: { path: ghostPath, eyes: { y: 44, spread: 10.5 } },
  drop: { path: dropPath, eyes: { y: 55, spread: 10.5 } },
  blob: { path: seed => blob(seed), eyes: { y: 49, spread: 10.5 } },
  cloud: { path: cloudPath, eyes: { y: 46, spread: 9.5 } },
  pill: { path: () => roundedRect(23, 15, 50, 65, 25), eyes: { y: 42, spread: 10.5 } },
  pebble: {
    path: seed => blob(seed, { cy: 52, rx: 32, ry: 25, wobble: 0.07 }),
    eyes: { y: 50, spread: 10.5 }
  },
  puddle: {
    path: seed => blob(seed, { cy: 58, rx: 34, ry: 19, wobble: 0.08 }),
    eyes: { y: 57, spread: 10, rx: 5.4, ry: 6.4 }
  },
  alien: { path: alienPath, eyes: { y: 49, spread: 11.5, rx: 7, ry: 9 } },
  cat: { path: catPath, eyes: { y: 52, spread: 10.5 } },
  droid: {
    path: droidPath,
    eyes: { y: 48, spread: 9.5, rx: 4.8, ry: 5.8 },
    decor: ctx => {
      ctx.beginPath();
      ctx.moveTo(48, 27);
      ctx.lineTo(48, 16);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(48, 14, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    }
  },
  mech: {
    path: () => roundedPolygon(regularPoints(8, 32, -Math.PI / 8), 10),
    eyes: { y: 47, spread: 10.5 }
  }
};

const geometryFor = (type: string): BotShape => GEOMETRY[type] || GEOMETRY.clover;

const CACHE = new Map<string, BotGeometry>();

// Silhouettes are static, so the sampled outline and the felt speckles are built once per type.
const buildGeometry = (type: string): BotGeometry => {
  if (CACHE.has(type)) return CACHE.get(type);
  const definition = geometryFor(type);
  const seed = hash(type);
  const path = definition.path(seed);
  const probe = document.createElement('canvas').getContext('2d')!;
  const outline = [];

  for (let index = 0; index < OUTLINE_SAMPLES; index += 1) {
    const angle = (index / OUTLINE_SAMPLES) * Math.PI * 2;
    let inside = 0;
    let outside = 54;
    for (let step = 0; step < 14; step += 1) {
      const radius = (inside + outside) / 2;
      if (probe.isPointInPath(path, 48 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius)) inside = radius;
      else outside = radius;
    }
    outline.push({ x: 48 + Math.cos(angle) * inside, y: 50 + Math.sin(angle) * inside, angle });
  }

  const random = quickRandom(seed ^ 0x9e3779b9);
  const speckles = [];
  for (let index = 0; index < 110; index += 1) {
    const x = 14 + random() * 68;
    const y = 14 + random() * 70;
    if (!probe.isPointInPath(path, x, y)) continue;
    speckles.push({ x, y, r: 0.3 + random() * 0.55, a: 0.12 + random() * 0.2 });
  }

  const built = { ...definition, body: path, outline, speckles };
  CACHE.set(type, built);
  return built;
};

/* -------------------------------------------------------------------- paint */

const REST = { bob: 0, sway: 0, lift: 0, scaleX: 1, scaleY: 1, rotate: 0, gazeX: 0, gazeY: 0 };

const motionFor = (state: string, time: number) => {
  if (state === 'working') {
    const hop = Math.abs(Math.sin(time * 3));
    return {
      lift: hop * 11,
      bob: 0,
      sway: Math.sin(time * 3) * 0.8,
      scaleX: 1 + (1 - hop) * 0.12,
      scaleY: 1 - (1 - hop) * 0.09 + hop * 0.05,
      rotate: Math.sin(time * 3) * 0.08,
      gazeX: Math.sin(time * 3.6) * 2.2,
      gazeY: 0.6
    };
  }

  if (state === 'sleeping') {
    const breathe = Math.sin(time * 0.8);
    return {
      lift: 1.6 - breathe * 1.2,
      bob: 0,
      sway: Math.sin(time * 0.4) * 0.8,
      scaleX: 1 + breathe * 0.025,
      scaleY: 1 - breathe * 0.035,
      rotate: -0.07,
      gazeX: 0,
      gazeY: 0
    };
  }

  const breathe = Math.sin(time * 1.8);
  const cycle = time % 2.9;
  const jump = cycle > 2.1 ? Math.sin(((cycle - 2.1) / 0.8) * Math.PI) : 0;
  return {
    lift: jump * 10,
    bob: Math.sin(time * 1.15) * 2.4,
    sway: Math.sin(time * 0.55) * 1.4,
    scaleX: 1 + breathe * 0.035 - jump * 0.05,
    scaleY: 1 - breathe * 0.04 + jump * 0.06,
    rotate: Math.sin(time * 0.55) * 0.07,
    gazeX: Math.sin(time * 0.85 + Math.sin(time * 0.29) * 1.8) * 3.4,
    gazeY: Math.sin(time * 1.3) * 1.1
  };
};

const paintFur = (
  ctx: CanvasRenderingContext2D,
  outline: BotGeometry['outline'],
  color: string,
  seed: number,
  { length, width, alpha }: { length: number; width: number; alpha: number }
) => {
  const random = quickRandom(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  outline.forEach(point => {
    const angle = point.angle + (random() - 0.5) * 0.5;
    const strand = length * (0.45 + random() * 0.85);
    ctx.moveTo(point.x, point.y);
    ctx.lineTo(point.x + Math.cos(angle) * strand, point.y + Math.sin(angle) * strand);
  });
  ctx.stroke();
  ctx.restore();
};

const paintBody = (
  ctx: CanvasRenderingContext2D,
  geometry: BotGeometry,
  palette: Palette,
  shading: string,
  seed: number
) => {
  const { body, outline, speckles } = geometry;
  const fabric = shading === 'fabric';

  // One sampled outline for every pass: rim light, felt strands and the flat edge all follow the
  // visible silhouette, so multi-lobe bodies never show the seams of their internal subpaths.
  const silhouette = new Path2D();
  outline.forEach((point, index) => {
    if (index === 0) silhouette.moveTo(point.x, point.y);
    else silhouette.lineTo(point.x, point.y);
  });
  silhouette.closePath();

  if (shading === 'flat') {
    ctx.fillStyle = palette.base;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    ctx.lineWidth = 3;
    ctx.strokeStyle = palette.edge;
    ctx.stroke(silhouette);
    ctx.restore();
    return;
  }

  if (fabric) paintFur(ctx, outline, palette.fuzz, seed + 11, { length: 1.4, width: 0.85, alpha: 0.5 });

  const volume = ctx.createLinearGradient(22, 16, 68, 86);
  volume.addColorStop(0, palette.high);
  volume.addColorStop(0.45, palette.base);
  volume.addColorStop(1, palette.shade);
  ctx.fillStyle = volume;
  ctx.fill(body);

  ctx.save();
  ctx.clip(body);

  const occlusion = ctx.createLinearGradient(0, 44, 0, 88);
  occlusion.addColorStop(0, 'rgba(10, 6, 18, 0)');
  occlusion.addColorStop(1, 'rgba(10, 6, 18, 0.3)');
  ctx.fillStyle = occlusion;
  ctx.fillRect(0, 40, UNIT, UNIT - 40);

  // Rim light: the same silhouette, offset so it catches the top-left edge.
  ctx.translate(-0.9, -1.1);
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = palette.fuzz;
  ctx.lineWidth = 2.6;
  ctx.stroke(silhouette);
  ctx.globalAlpha = 1;
  ctx.translate(0.9, 1.1);

  if (fabric) {
    speckles.forEach(dot => {
      ctx.globalAlpha = dot.a;
      ctx.fillStyle = palette.shade;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  const gloss = ctx.createRadialGradient(36, 30, 1, 38, 33, 21);
  gloss.addColorStop(0, `rgba(255, 255, 255, ${shading === 'plastic' ? 0.7 : 0.42})`);
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, UNIT, UNIT);

  ctx.restore();

  if (fabric) paintFur(ctx, outline, palette.fuzz, seed + 23, { length: 0.8, width: 0.6, alpha: 0.28 });
};

const paintFace = (
  ctx: CanvasRenderingContext2D,
  eyes: BotGeometry['eyes'],
  palette: Palette,
  { blink, gazeX, gazeY, sleeping }: { blink: number; gazeX: number; gazeY: number; sleeping: boolean }
) => {
  const rx = eyes.rx ?? 6.2;
  const ry = eyes.ry ?? 8;
  const y = eyes.y;
  const left = 48 - eyes.spread;
  const right = 48 + eyes.spread;

  [left - 5, right + 5].forEach(x => {
    const blush = ctx.createRadialGradient(x, y + 10, 0, x, y + 10, 7.5);
    blush.addColorStop(0, palette.blush);
    blush.addColorStop(1, 'rgba(255, 120, 170, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(x, y + 10, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  [left, right].forEach(x => {
    if (sleeping) {
      ctx.beginPath();
      ctx.arc(x, y - 1, rx * 0.95, Math.PI * 0.15, Math.PI * 0.85);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();
      return;
    }

    const close = Math.max(0, Math.min(1, blink));
    const height = Math.max(0.8, ry * (1 - close * 0.92));
    const cx = x + gazeX;
    const cy = y + gazeY;

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, height, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();

    if (close < 0.5) {
      ctx.beginPath();
      ctx.arc(cx - rx * 0.34, cy - height * 0.42, rx * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + rx * 0.28, cy + height * 0.36, rx * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();
    }
  });

  ctx.beginPath();
  if (sleeping) {
    ctx.arc(48, y + 13, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(27, 20, 38, 0.5)';
    ctx.fill();
  } else {
    ctx.arc(48, y + 9, 4.6, Math.PI * 0.18, Math.PI * 0.82);
    ctx.strokeStyle = 'rgba(27, 20, 38, 0.42)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
};

const paintSleep = (ctx: CanvasRenderingContext2D, time: number) => {
  const drift = (time * 0.42) % 1;
  [
    { phase: drift, size: 16, x: 72, alpha: 0.6 },
    { phase: (drift + 0.5) % 1, size: 11, x: 80, alpha: 0.35 }
  ].forEach(letter => {
    ctx.save();
    ctx.globalAlpha = letter.alpha * Math.sin(letter.phase * Math.PI);
    ctx.fillStyle = '#d7cbf0';
    ctx.font = `600 ${letter.size}px system-ui, sans-serif`;
    ctx.fillText('z', letter.x + letter.phase * 6, 36 - letter.phase * 28);
    ctx.restore();
  });
};

const paletteFor = (color: string): Palette => {
  const rgb = hexToRgb(color);
  return {
    base: mix(rgb, LIGHT, 0.08),
    high: mix(rgb, LIGHT, 0.44),
    shade: mix(rgb, DARK, 0.36),
    edge: mix(rgb, DARK, 0.5),
    fuzz: mix(rgb, LIGHT, 0.3),
    blush: 'rgba(255, 128, 178, 0.32)'
  };
};

const BotAvatar = ({
  type = 'clover',
  state = 'idle',
  size = 96,
  color = '#c6b5ff',
  shading = 'fabric',
  speed = 1,
  paused = false,
  className = '',
  style
}: BotAvatarProps) => {
  const canvasRef = useRef(null);
  const clockRef = useRef(0);
  const botType = TYPES.includes(type) ? type : 'clover';
  const botState = ['idle', 'working', 'sleeping'].includes(state) ? state : 'idle';

  const palette = useMemo(() => paletteFor(color), [color]);

  // Silhouettes and the plush layer are static, so they are rebuilt only for the props that shape them.
  const geometry = useMemo(() => (typeof document === 'undefined' ? null : buildGeometry(botType)), [botType]);

  const bodyLayer = useMemo(() => {
    if (!geometry || typeof document === 'undefined') return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const pixels = Math.max(16, Math.round(size * dpr));
    const layer = document.createElement('canvas');
    layer.width = pixels;
    layer.height = pixels;
    const layerCtx = layer.getContext('2d');
    if (!layerCtx) return null;
    const scale = pixels / UNIT;
    layerCtx.setTransform(scale, 0, 0, scale, 0, 0);
    paintBody(layerCtx, geometry, palette, shading, hash(botType));
    return layer;
  }, [geometry, botType, size, palette, shading]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !geometry || !bodyLayer) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    canvas.width = bodyLayer.width;
    canvas.height = bodyLayer.height;

    const scale = bodyLayer.width / UNIT;
    const rate = Math.max(0, Number(speed) || 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = paused || reduce || rate === 0;

    const draw = seconds => {
      const time = paused ? 0 : seconds * rate;
      const motion = paused ? REST : motionFor(botState, time);
      const blinkWindow = botState === 'working' ? 2.6 : 3.2;
      const blinkPhase = time % blinkWindow;
      const blink =
        !still && botState !== 'sleeping' && blinkPhase < 0.16 ? Math.sin((blinkPhase / 0.16) * Math.PI) : 0;
      const sleeping = botState === 'sleeping';

      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, UNIT, UNIT);

      // Contact shadow: soft, and thinner the higher the bot hops.
      const lift = motion.lift;
      const shadow = ctx.createRadialGradient(48, 82, 2, 48, 82, 30);
      shadow.addColorStop(0, `rgba(8, 5, 15, ${0.34 * (1 - Math.min(0.75, lift / 14))})`);
      shadow.addColorStop(1, 'rgba(8, 5, 15, 0)');
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.ellipse(48, 82, 30 - lift * 0.6, 9 - lift * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(48 + motion.sway, 50 - lift + motion.bob);
      ctx.scale(motion.scaleX, motion.scaleY);
      ctx.rotate(motion.rotate);
      ctx.translate(-48, -50);

      ctx.drawImage(bodyLayer, 0, 0, UNIT, UNIT);
      if (geometry.decor) geometry.decor(ctx);
      paintFace(ctx, geometry.eyes, palette, {
        blink,
        gazeX: motion.gazeX,
        gazeY: motion.gazeY,
        sleeping
      });

      ctx.restore();

      if (sleeping && !still) paintSleep(ctx, time);
    };

    if (still) {
      draw(0.4);
      return undefined;
    }

    // The clock survives restarts, so changing a prop never snaps the pose back to frame zero.
    if (!clockRef.current) clockRef.current = performance.now();
    const started = clockRef.current;
    draw((performance.now() - started) / 1000);

    let frame = 0;
    const loop = now => {
      draw((now - started) / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [geometry, bodyLayer, palette, botState, speed, paused]);

  return (
    <span
      className={`inline-flex flex-none align-middle leading-none ${className}`.trim()}
      style={{ width: size, height: size, ...style }}
      role="img"
      aria-label={`${botType} bot avatar, ${botState}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </span>
  );
};

export default BotAvatar;
