'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';

type Palette = 'colorful' | 'ocean' | 'sunset' | 'mono';
type VoiceState = 'idle' | 'listening' | 'processing';

const PALETTES: Record<Palette, string[]> = {
  colorful: ['#ff4678', '#3cbeff', '#af46ff', '#3cdc82', '#ffb03c'],
  ocean: ['#1ec8ff', '#3d7bff', '#7b5bff', '#2ee6c8', '#59f0ff'],
  sunset: ['#ff6a3d', '#ff4678', '#ffb03c', '#b23bff', '#ff8a5c'],
  mono: ['#e8e2f5', '#b9b2cc', '#8f88a6', '#d7d0e6', '#a49db8']
};

const TAU = Math.PI * 2;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const withAlpha = (hex: string, alpha: number) => {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map(char => char + char)
          .join('')
      : value;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
};

const autoLevel = (state: VoiceState, time: number) => {
  if (state === 'processing') return clamp01(0.3 + Math.sin(time * 2.4) * 0.08 + Math.sin(time * 5.2) * 0.04);
  if (state === 'idle') return clamp01(0.1 + Math.sin(time * 0.9) * 0.03);
  return clamp01(0.52 + Math.sin(time * 2.1) * 0.22 + Math.sin(time * 5.6 + 1.2) * 0.12);
};

interface VoiceGlowProps {
  state?: VoiceState;
  level?: number | (() => number) | null;
  palette?: Palette;
  reach?: number;
  bend?: number;
  paused?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * A colourful glow that rises from the bottom of an input with the voice, and sweeps side to side
 * while an answer is being thought through.
 *
 * The glow is drawn on a canvas behind `children`, so a chat input or a phone screen keeps its own
 * layout and the light spills out around it. `reach` sets how tall the light grows at full level and
 * `bend` lifts the middle of the glow into a soft arc.
 */
const VoiceGlow = ({
  state = 'listening',
  level = null,
  palette = 'colorful',
  reach = 170,
  bend = 22,
  paused = false,
  children,
  className = '',
  style
}: VoiceGlowProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const sizeRef = useRef({ width: 240, height: reach + 56 });
  const configRef = useRef({ state, level, palette, reach, bend, paused });
  configRef.current = { state, level, palette, reach, bend, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      sizeRef.current = { width, height };
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };

    resize();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);

    const readLevel = (time: number) => {
      const source = configRef.current.level;
      const value = typeof source === 'function' ? source() : typeof source === 'number' ? source : null;
      if (value === null) return autoLevel(configRef.current.state, time);
      return Number.isFinite(value) ? clamp01(value) : 0;
    };

    const draw = (time: number) => {
      const { state: mode, palette: colors, bend: curve, reach: reachPx } = configRef.current;
      const level = clamp01(readLevel(time));
      const { width, height: canvasHeight } = sizeRef.current;
      const tones = PALETTES[colors] || PALETTES.colorful;
      const lift = reachPx * (0.42 + 0.58 * level);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, canvasHeight);
      ctx.globalCompositeOperation = 'lighter';

      const seam = canvasHeight - 2;
      const arcAt = (x: number) => {
        const across = Math.min(1, Math.abs(x - width / 2) / (width / 2));
        return seam - curve * (1 - across * across);
      };

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, arcAt(width));
      for (let x = width; x >= 0; x -= 8) ctx.lineTo(x, arcAt(x));
      ctx.closePath();
      ctx.clip();

      const lobes = [
        { x: 0, rx: 0.3, ry: 0.72, band: 0 },
        { x: -0.24, rx: 0.24, ry: 0.6, band: 1 },
        { x: 0.24, rx: 0.24, ry: 0.6, band: 1 },
        { x: -0.41, rx: 0.19, ry: 0.46, band: 2 },
        { x: 0.41, rx: 0.19, ry: 0.46, band: 2 },
        { x: -0.54, rx: 0.14, ry: 0.32, band: 1 },
        { x: 0.54, rx: 0.14, ry: 0.32, band: 1 }
      ];

      lobes.forEach((lobe, index) => {
        const drift = Math.sin(time * (0.7 + index * 0.11) + index * 1.7) * width * 0.014;
        const x = width / 2 + lobe.x * width + drift;
        const cy = arcAt(x) + 2;
        const rx = Math.max(8, lobe.rx * width * (1 + level * 0.06));
        const ry = Math.max(6, lift * lobe.ry);
        const tone = tones[lobe.band % tones.length];

        ctx.save();
        ctx.translate(x, cy);
        ctx.scale(rx, ry);
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        gradient.addColorStop(0, withAlpha(tone, 0.55 + level * 0.25));
        gradient.addColorStop(0.45, withAlpha(tone, 0.26 + level * 0.2));
        gradient.addColorStop(1, withAlpha(tone, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, TAU);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();

      // A bright seam where the glow meets the input, following the same arc.
      const seamGradient = ctx.createLinearGradient(0, 0, width, 0);
      tones.forEach((tone, index) => seamGradient.addColorStop(index / (tones.length - 1), withAlpha(tone, 0.75)));
      seamGradient.addColorStop(1, withAlpha(tones[0], 0.75));
      ctx.strokeStyle = seamGradient;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.4 + level * 0.45;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 8) {
        if (x === 0) ctx.moveTo(x, arcAt(x));
        else ctx.lineTo(x, arcAt(x));
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Fade the ends so the light never shows a cut edge.
      ctx.globalCompositeOperation = 'destination-out';
      const edge = width * 0.16;
      const fadeLeft = ctx.createLinearGradient(0, 0, edge, 0);
      fadeLeft.addColorStop(0, 'rgba(0, 0, 0, 1)');
      fadeLeft.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fadeLeft;
      ctx.fillRect(0, 0, edge, canvasHeight);
      const fadeRight = ctx.createLinearGradient(width - edge, 0, width, 0);
      fadeRight.addColorStop(0, 'rgba(0, 0, 0, 0)');
      fadeRight.addColorStop(1, 'rgba(0, 0, 0, 1)');
      ctx.fillStyle = fadeRight;
      ctx.fillRect(width - edge, 0, edge, canvasHeight);
      ctx.globalCompositeOperation = 'source-over';

      if (mode === 'processing') {
        const sweep = width / 2 + Math.sin(time * 0.85) * width * 0.34;
        const band = width * 0.2;
        const sheen = ctx.createLinearGradient(sweep - band, 0, sweep + band, 0);
        sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheen.addColorStop(0.5, `rgba(255, 255, 255, ${0.16 + level * 0.12})`);
        sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(sweep - band, canvasHeight - lift * 1.05, band * 2, lift * 1.05);
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    let frame = 0;
    let last = performance.now();
    let stillFrames = 0;
    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!configRef.current.paused && !reduced) timeRef.current += delta;
      stillFrames += 1;
      if (!reduced || stillFrames % 10 === 0) draw(timeRef.current);
      frame = requestAnimationFrame(tick);
    };

    draw(timeRef.current);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  const height = reach + 24;

  return (
    <div
      className={`relative isolate inline-flex ${className}`.trim()}
      style={style}
      data-state={state}
      role="group"
      aria-label={`Voice glow, ${state}`}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute left-[-12%] z-0 w-[124%]"
        style={{ height, bottom: 0 }}
        aria-hidden="true"
      />
      <div className="relative z-[1] flex w-full">{children}</div>
    </div>
  );
};

export default VoiceGlow;
