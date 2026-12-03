'use client';

import { useCallback, useEffect, useId, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import './DistortionWave.css';

const PALETTES = {
  colorful: ['#8b5cf6', '#22d3ee', '#f472b6', '#fbbf24'],
  ocean: ['#38bdf8', '#22d3ee', '#818cf8', '#a5f3fc'],
  sunset: ['#fb7185', '#f59e0b', '#f472b6', '#fdba74'],
  green: ['#34d399', '#a3e635', '#22d3ee', '#d9f99d'],
  mono: ['#f4f4f5', '#a1a1aa', '#ffffff', '#71717a']
} as const;

export type DistortionWaveType = 'vertical' | 'horizontal' | 'center';
export type DistortionWavePalette = keyof typeof PALETTES;

export interface DistortionWaveSource {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

export interface DistortionWaveProps {
  children?: ReactNode;
  revealedContent?: ReactNode;
  overlay?: ReactNode;
  revealed?: boolean;
  type?: DistortionWaveType;
  palette?: DistortionWavePalette;
  source?: RefObject<HTMLElement | null> | DistortionWaveSource | null;
  duration?: number;
  anticipation?: number;
  className?: string;
  style?: CSSProperties;
}

type Edge = { points: [number, number][]; closed: boolean; side: 'right' | 'bottom' | null };
type Point = { x: number; y: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeInOut = (value: number) => 0.5 - Math.cos(Math.PI * value) / 2;

const isSourceRef = (
  value: RefObject<HTMLElement | null> | DistortionWaveSource
): value is RefObject<HTMLElement | null> => typeof value === 'object' && value !== null && 'current' in value;

const hiddenClip = 'inset(100% 0px 0px 0px)';
const shownClip = 'inset(0px)';

/**
 * A colourful wave that carries one screen into the next.
 *
 * The incoming screen is a real DOM layer clipped to the wave front, so its content stays sharp and
 * selectable. A canvas paints the coloured edge, and an SVG displacement map bends the incoming
 * pixels while the front travels. The outgoing screen leans toward the trigger before the wave
 * leaves, which is what makes the motion read as a push rather than a plain wipe.
 */
const DistortionWave = ({
  children,
  revealedContent,
  overlay = null,
  revealed = false,
  type = 'vertical',
  palette = 'colorful',
  source = null,
  duration = 1.1,
  anticipation = 0.12,
  className = '',
  style
}: DistortionWaveProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const filterId = `distortion-wave-${uid}`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const revealedRef = useRef<HTMLDivElement | null>(null);
  const filteredRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mapRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const frameRef = useRef(0);
  const progressRef = useRef(revealed ? 1 : 0);
  const mountedRef = useRef(false);
  const configRef = useRef<{
    type: DistortionWaveType;
    palette: DistortionWavePalette;
    source: DistortionWaveProps['source'];
    duration: number;
    anticipation: number;
  }>({ type, palette, source, duration, anticipation });

  configRef.current = { type, palette, source, duration, anticipation };

  const resolveSource = useCallback((width: number, height: number): Point => {
    const container = containerRef.current;
    const origin = configRef.current.source;

    if (origin && isSourceRef(origin)) {
      const target = origin.current;
      if (target && container) {
        const box = container.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - box.left,
          y: rect.top + rect.height / 2 - box.top
        };
      }
    } else if (origin) {
      const rect = origin as DistortionWaveSource;
      return {
        x: (rect.x + (rect.w ?? 0) / 2) * width,
        y: (rect.y + (rect.h ?? 0) / 2) * height
      };
    }

    if (configRef.current.type === 'horizontal') return { x: 0, y: height / 2 };
    if (configRef.current.type === 'center') return { x: width / 2, y: height / 2 };
    return { x: width / 2, y: height };
  }, []);

  const buildEdge = useCallback((width: number, height: number, waveT: number, phase: number): Edge => {
    const mode = configRef.current.type;
    const envelope = Math.sin(Math.PI * clamp01(waveT));
    const eased = easeInOut(clamp01(waveT));
    const amplitude = Math.min(54, Math.min(width, height) * 0.11) * envelope;
    const sinePhase = phase * Math.PI * 1.7;

    if (mode === 'center') {
      const radius = Math.hypot(width, height) * 0.62 * eased;
      const points: [number, number][] = [];
      for (let index = 0; index <= 128; index += 1) {
        const angle = (index / 128) * Math.PI * 2;
        const wobble = 1 + Math.sin(angle * 6 + sinePhase) * 0.03 * envelope;
        points.push([width / 2 + Math.cos(angle) * radius * wobble, height / 2 + Math.sin(angle) * radius * wobble]);
      }
      return { points, closed: true, side: null };
    }

    if (mode === 'horizontal') {
      const base = width + amplitude + 24 - (width + amplitude * 2 + 48) * eased;
      const points: [number, number][] = [];
      for (let index = 0; index <= 44; index += 1) {
        const y = (index / 44) * height;
        const x = base + Math.sin((y / Math.max(1, height)) * Math.PI * 2.6 + sinePhase) * amplitude;
        points.push([x, y]);
      }
      return { points, closed: false, side: 'right' };
    }

    const base = height + amplitude + 24 - (height + amplitude * 2 + 48) * eased;
    const points: [number, number][] = [];
    for (let index = 0; index <= 44; index += 1) {
      const x = (index / 44) * width;
      const y = base + Math.sin((x / Math.max(1, width)) * Math.PI * 2.6 + sinePhase) * amplitude;
      points.push([x, y]);
    }
    return { points, closed: false, side: 'bottom' };
  }, []);

  const toClipPath = useCallback((edge: Edge, width: number, height: number) => {
    const round = ([x, y]: [number, number]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`;

    if (edge.closed) {
      return `polygon(${edge.points.map(round).join(', ')})`;
    }

    if (edge.side === 'right') {
      const points: [number, number][] = [[width + 60, 0], ...edge.points, [width + 60, height]];
      return `polygon(${points.map(round).join(', ')})`;
    }

    const points: [number, number][] = [[0, height + 60], ...edge.points, [width, height + 60]];
    return `polygon(${points.map(round).join(', ')})`;
  }, []);

  const paintRibbon = useCallback((edge: Edge, width: number, height: number, waveT: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !width || !height) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratio = Math.min(2, typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const envelope = Math.sin(Math.PI * clamp01(waveT));
    if (envelope < 0.015) return;

    const colors = PALETTES[configRef.current.palette] || PALETTES.colorful;
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));

    const path = new Path2D();
    edge.points.forEach(([x, y], index) => {
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    if (edge.closed) path.closePath();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';

    // Wide bloom behind the front.
    ctx.save();
    ctx.filter = 'blur(18px)';
    ctx.globalAlpha = 0.42 * envelope;
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 44;
    ctx.stroke(path);
    ctx.restore();

    // The band of colour the wave leaves on the edges.
    ctx.globalAlpha = 0.85 * envelope;
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 14;
    ctx.stroke(path);

    // Bright core, so the front reads as a thin sheet of light.
    ctx.globalAlpha = 0.75 * envelope;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2.2;
    ctx.stroke(path);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  const settle = useCallback((target: 0 | 1) => {
    const container = containerRef.current;
    const layer = revealedRef.current;
    const base = baseRef.current;

    // The inactive screen is hidden rather than merely clipped, so it leaves the tab order.
    if (base) base.style.visibility = target ? 'hidden' : 'visible';
    if (layer) {
      layer.style.clipPath = target ? shownClip : hiddenClip;
      layer.style.visibility = target ? 'visible' : 'hidden';
      layer.style.pointerEvents = target ? 'auto' : 'none';
    }
    if (filteredRef.current) filteredRef.current.style.filter = '';

    if (container) container.style.transform = '';

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mapRef.current) mapRef.current.setAttribute('scale', '0');
  }, []);

  const animate = useCallback(
    (target: boolean) => {
      const container = containerRef.current;
      const layer = revealedRef.current;
      if (!container || !layer) return;

      const { width, height } = container.getBoundingClientRect();
      const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!width || !height || reduced) {
        progressRef.current = target ? 1 : 0;
        settle(target ? 1 : 0);
        return;
      }

      cancelAnimationFrame(frameRef.current);
      const startTime = performance.now();
      const total = Math.max(
        280,
        Number.isFinite(configRef.current.duration) ? configRef.current.duration * 1000 : 1100
      );
      const hold = Math.min(0.4, Math.max(0, configRef.current.anticipation));
      const from = progressRef.current;
      const to = target ? 1 : 0;
      const sourcePoint = resolveSource(width, height);

      if (filteredRef.current) filteredRef.current.style.filter = `url(#${filterId})`;
      layer.style.visibility = 'visible';
      layer.style.pointerEvents = 'none';
      if (baseRef.current) baseRef.current.style.visibility = 'visible';

      const tick = (now: number) => {
        const raw = clamp01((now - startTime) / total);
        const travel = clamp01((raw - hold) / Math.max(0.01, 1 - hold));
        const waveT = from + (to - from) * easeInOut(travel);
        progressRef.current = waveT;

        const edge = buildEdge(width, height, waveT, raw);
        layer.style.clipPath = toClipPath(edge, width, height);
        paintRibbon(edge, width, height, waveT);

        // Anticipation: the outgoing screen leans into the trigger, then releases.
        const pull = hold > 0 ? Math.sin(Math.PI * Math.min(1, raw / hold)) : 0;
        const dx = (sourcePoint.x - width / 2) * 0.035 * pull;
        const dy = (sourcePoint.y - height / 2) * 0.035 * pull;
        container.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${(
          1 -
          0.014 * pull
        ).toFixed(4)})`;

        if (mapRef.current) {
          mapRef.current.setAttribute('scale', (Math.sin(Math.PI * travel) * 11).toFixed(2));
        }

        if (raw < 1) {
          frameRef.current = requestAnimationFrame(tick);
        } else {
          progressRef.current = to;
          settle(to ? 1 : 0);
        }
      };

      frameRef.current = requestAnimationFrame(tick);
    },
    [buildEdge, filterId, paintRibbon, resolveSource, settle, toClipPath]
  );

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      settle(revealed ? 1 : 0);
      return undefined;
    }
    animate(revealed);
    return undefined;
  }, [animate, revealed, settle]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
    },
    []
  );

  return (
    <div
      ref={containerRef}
      className={`relative isolate overflow-hidden rounded-[inherit] will-change-transform ${className}`.trim()}
      data-revealed={revealed ? 'true' : 'false'}
      style={style}
    >
      <div className="relative z-0" ref={baseRef} aria-hidden={revealed ? 'true' : undefined}>
        {children}
      </div>

      <div
        className="absolute inset-0 z-[1] overflow-hidden will-change-[clip-path]"
        ref={revealedRef}
        style={{ clipPath: hiddenClip }}
        aria-hidden={revealed ? undefined : 'true'}
      >
        <div className="distortion-wave__filtered" ref={filteredRef}>
          {revealedContent}
        </div>
      </div>

      <canvas className="pointer-events-none absolute inset-0 z-[2] h-full w-full" ref={canvasRef} aria-hidden="true" />

      {overlay ? (
        <div className="pointer-events-none absolute inset-0 z-[3] [&>*]:pointer-events-auto">{overlay}</div>
      ) : null}

      <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="9" result="noise" />
          <feDisplacementMap
            ref={mapRef}
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </div>
  );
};

export default DistortionWave;
