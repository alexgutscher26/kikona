'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import './VoiceRing.css';

const EMOTIONS = {
  neutral: ['#5eead4', '#818cf8', '#e879f9', '#38bdf8'],
  positive: ['#86efac', '#34d399', '#5eead4', '#a3e635'],
  negative: ['#fda4af', '#fb7185', '#c084fc', '#f97316']
} as const;

const MONO = '#c7c9d1';
const MONO_DIM = '#6b6f7b';

export type VoiceRingType = 'ring' | 'mono';
export type VoiceRingState = 'idle' | 'listening' | 'speaking' | 'processing';
export type VoiceRingEmotion = keyof typeof EMOTIONS;

export interface VoiceRingProps {
  type?: VoiceRingType;
  state?: VoiceRingState;
  size?: number;
  level?: number | (() => number) | null;
  emotion?: VoiceRingEmotion;
  lean?: number;
  direction?: number;
  rings?: number;
  gap?: number;
  halo?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const TAU = Math.PI * 2;

const autoLevel = (state: VoiceRingState, time: number) => {
  if (state === 'idle') return 0.08 + Math.sin(time * 0.8) * 0.03;
  if (state === 'processing') return 0.1 + Math.sin(time * 1.4) * 0.02;
  if (state === 'speaking') {
    return clamp01(0.52 + Math.sin(time * 2.6) * 0.22 + Math.sin(time * 6.1 + 1.4) * 0.14);
  }
  return clamp01(0.44 + Math.sin(time * 1.5) * 0.2 + Math.sin(time * 3.9 + 0.8) * 0.12);
};

/**
 * A ring of light for voice interfaces.
 *
 * `ring` draws a glassy spectrum: concentric ellipses whose radii bend with the voice, a conic
 * gradient that carries the mood colour around the loop, and a halo that grows with the level.
 * `mono` is two loops of grey tube that a voice opens into a turning globe. Both read a level from
 * 0 to 1 and lean toward the speaker when `lean` is above zero.
 */
const VoiceRing = ({
  type = 'ring',
  state = 'listening',
  size = 240,
  level = null,
  emotion = 'neutral',
  lean = 0.9,
  direction = 0,
  rings = 6,
  gap = 0.02,
  halo = 0.5,
  paused = false,
  className = '',
  style
}: VoiceRingProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const configRef = useRef({ type, state, size, level, emotion, lean, direction, rings, gap, halo, paused });

  configRef.current = { type, state, size, level, emotion, lean, direction, rings, gap, halo, paused };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pixels = Math.round(size * ratio);
    canvas.width = pixels;
    canvas.height = pixels;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors = EMOTIONS[configRef.current.emotion] || EMOTIONS.neutral;
    let frame = 0;
    let last = performance.now();

    const readLevel = (time: number) => {
      const source = configRef.current.level;
      const value = typeof source === 'function' ? source() : typeof source === 'number' ? source : null;
      if (value === null) return autoLevel(configRef.current.state, time);
      return Number.isFinite(value) ? clamp01(value) : 0;
    };

    // Conic gradients are recent in canvas; a linear sweep reads the same when they are missing.
    const spectrum = (angle: number, cx: number, cy: number) => {
      const gradient =
        typeof ctx.createConicGradient === 'function'
          ? ctx.createConicGradient(angle, cx, cy)
          : ctx.createLinearGradient(cx - size / 2, cy, cx + size / 2, cy);
      colors.forEach((color, stop) => gradient.addColorStop(stop / (colors.length - 1), color));
      gradient.addColorStop(1, colors[0]);
      return gradient;
    };

    const ellipsePath = (
      cx: number,
      cy: number,
      radius: number,
      squash: number,
      tilt: number,
      wobble: number,
      phase: number
    ) => {
      const path = new Path2D();
      const steps = 132;
      for (let index = 0; index <= steps; index += 1) {
        const angle = (index / steps) * TAU;
        const ripple =
          1 + Math.sin(angle * 3 + phase * 1.2 + wobble) * 0.018 + Math.sin(angle * 5 - phase * 0.8) * 0.01;
        const x = Math.cos(angle) * radius * ripple;
        const y = Math.sin(angle) * radius * squash * ripple;
        const px = cx + x * Math.cos(tilt) - y * Math.sin(tilt);
        const py = cy + x * Math.sin(tilt) + y * Math.cos(tilt);
        if (index === 0) path.moveTo(px, py);
        else path.lineTo(px, py);
      }
      path.closePath();
      return path;
    };

    const project = (
      x: number,
      y: number,
      z: number,
      cx: number,
      cy: number,
      yaw: number,
      pitch: number,
      depth: number
    ) => {
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const rotatedX = x * cosYaw - z * sinYaw;
      const rotatedZ = x * sinYaw + z * cosYaw;
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const rotatedY = y * cosPitch - rotatedZ * sinPitch;
      const finalZ = y * sinPitch + rotatedZ * cosPitch;
      const perspective = 1 / (1 - finalZ * depth);
      return { x: cx + rotatedX * perspective, y: cy + rotatedY * perspective, z: finalZ };
    };

    const drawRing = (time: number, levelValue: number) => {
      const {
        rings: count,
        gap: spacing,
        halo: glow,
        lean: leanAmount,
        direction: angle,
        state: mode
      } = configRef.current;
      const center = size / 2;
      const leanRadians = (angle * Math.PI) / 180;
      const push = leanAmount * levelValue * size * 0.035;
      const cx = center + Math.cos(leanRadians) * push;
      const cy = center + Math.sin(leanRadians) * push * 0.7;
      const base = size * (mode === 'processing' ? 0.3 : 0.345);
      const tilt = -0.3;
      const total = Math.max(1, count - 1);

      const background = ctx.createRadialGradient(cx, cy, size * 0.02, cx, cy, size * 0.52);
      background.addColorStop(
        0,
        `${colors[1]}${Math.round(18 + levelValue * 22)
          .toString(16)
          .padStart(2, '0')}`
      );
      background.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, size, size);

      for (let index = 0; index < count; index += 1) {
        const k = index / total;
        const radius = base * (1 + (index - total / 2) * spacing * 5.4);
        const voice = levelValue * (0.045 + 0.13 * (1 - k));
        const breathing = Math.sin(time * (1.1 + index * 0.06) + index * 0.9) * 0.008;
        const path = ellipsePath(
          cx,
          cy,
          radius * (1 + voice + breathing),
          0.42,
          tilt + Math.sin(time * 0.3 + index) * 0.02,
          index * 0.8,
          time * (0.9 + index * 0.05) + index
        );

        const gradient = spectrum(time * (mode === 'processing' ? 0.9 : 0.28) + index * 0.4, cx, cy);

        ctx.globalCompositeOperation = 'lighter';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.globalAlpha = (0.18 + 0.28 * (1 - k)) * (0.4 + glow);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = size * (0.018 + 0.012 * (1 - k));
        ctx.filter = `blur(${size * 0.022}px)`;
        ctx.stroke(path);

        ctx.filter = 'none';
        ctx.globalAlpha = 0.42 + 0.5 * (1 - k);
        ctx.lineWidth = Math.max(1, size * 0.0055 * (1 - k * 0.45));
        ctx.stroke(path);

        // Specular glass highlight along the top-left of each loop.
        ctx.globalAlpha = 0.2 + 0.18 * (1 - k);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = Math.max(0.8, size * 0.0022);
        ctx.stroke(path);
      }

      if (mode === 'processing') {
        const sweep = time * 1.7;
        const sweepGradient = spectrum(sweep, cx, cy);
        sweepGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sweepGradient.addColorStop(0.08, 'rgba(255, 255, 255, 0.5)');
        sweepGradient.addColorStop(0.2, 'rgba(255, 255, 255, 0)');
        sweepGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = sweepGradient;
        ctx.lineWidth = Math.max(1.2, size * 0.004);
        ctx.beginPath();
        ctx.ellipse(cx, cy, base * 1.12, base * 0.42 * 1.12, tilt, 0, TAU);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const drawMono = (time: number, levelValue: number) => {
      const { lean: leanAmount, direction: angle, rings: loopCount, state: mode } = configRef.current;
      const center = size / 2;
      const leanRadians = (angle * Math.PI) / 180;
      const push = leanAmount * levelValue * size * 0.03;
      const cx = center + Math.cos(leanRadians) * push;
      const cy = center + Math.sin(leanRadians) * push * 0.7;
      const open = clamp01((levelValue - 0.1) / 0.75);
      const radius = size * (0.19 + 0.13 * open);
      const yaw = time * (mode === 'processing' ? 1.1 : 0.42);
      const pitch = -0.42 + Math.sin(time * 0.4) * 0.08;
      const wobble = 0.5;

      const glowBack = ctx.createRadialGradient(cx, cy, size * 0.03, cx, cy, size * 0.44);
      glowBack.addColorStop(0, 'rgba(186, 192, 206, 0.14)');
      glowBack.addColorStop(1, 'rgba(186, 192, 206, 0)');
      ctx.fillStyle = glowBack;
      ctx.fillRect(0, 0, size, size);

      const tube = (points: { x: number; y: number; z: number }[], frontOnly: boolean) => {
        const path = new Path2D();
        let started = false;
        points.forEach(point => {
          if (frontOnly && point.z <= 0) {
            started = false;
            return;
          }
          if (!started) {
            path.moveTo(point.x, point.y);
            started = true;
          } else {
            path.lineTo(point.x, point.y);
          }
        });
        return path;
      };

      // A loop is one polyline: the back half is dim and thin, the front half bright and thick.
      const drawLoop = (points: { x: number; y: number; z: number }[], alpha: number) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = alpha * 0.5;
        ctx.strokeStyle = MONO_DIM;
        ctx.lineWidth = Math.max(1, size * 0.008);
        ctx.stroke(tube(points, false));

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = MONO;
        ctx.lineWidth = Math.max(1.2, size * 0.013);
        ctx.stroke(tube(points, true));
      };

      const loopPoints = (variant: 'equator' | 'meridian', offset: number, latitude: number) => {
        const points = [];
        const steps = 150;
        const cosLat = Math.cos(latitude);
        for (let index = 0; index <= steps; index += 1) {
          const theta = (index / steps) * TAU;
          const ripple = 1 + Math.sin(theta * 3 + time * 1.3 + offset) * 0.018 * wobble;
          let x;
          let y;
          let z;
          if (variant === 'equator') {
            x = Math.cos(theta) * radius;
            y = Math.sin(latitude) * radius;
            z = Math.sin(theta) * radius;
          } else {
            x = Math.cos(theta) * radius * cosLat;
            y = Math.sin(theta) * radius * cosLat;
            z = 0;
          }
          points.push(project(x * ripple, y * ripple, z * ripple, cx, cy, yaw + offset, pitch, 0.0016));
        }
        return points;
      };

      drawLoop(loopPoints('equator', 0, 0), 1);
      drawLoop(loopPoints('meridian', Math.PI / 2, 0), 0.92);

      // Extra latitude loops fade in as the voice opens the two loops into a turning globe.
      const extras = Math.max(0, Math.round(loopCount) - 2);
      for (let index = 0; index < extras; index += 1) {
        const spread = 1.15;
        const latitude = ((index + 1) / (extras + 1)) * spread * 2 - spread;
        const alpha = clamp01(open * 1.4 - index * 0.12) * 0.55;
        if (alpha > 0.02) drawLoop(loopPoints('equator', 0, latitude + Math.sin(time * 0.5 + index) * 0.08), alpha);
      }

      ctx.globalAlpha = 1;
    };

    const draw = (time: number) => {
      const levelValue = clamp01(readLevel(time));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size, size);
      if (configRef.current.type === 'mono') drawMono(time, levelValue);
      else drawRing(time, levelValue);
    };

    let stillFrames = 0;
    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!configRef.current.paused && !reduced) timeRef.current += delta;
      stillFrames += 1;
      // With reduced motion the picture is static, but props still need to reach the canvas.
      if (!reduced || stillFrames % 10 === 0) draw(timeRef.current);
      frame = requestAnimationFrame(tick);
    };

    draw(timeRef.current);
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
    // Recreating the loop on these props would reset the phase, so only the colours and canvas size restart it.
  }, [size, emotion, type]);

  return (
    <span
      className={`voice-ring${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size, ...style }}
      data-state={state}
      role="img"
      aria-label={`Voice ring, ${state}`}
    >
      <canvas ref={canvasRef} className="voice-ring__canvas" style={{ width: size, height: size }} aria-hidden="true" />
    </span>
  );
};

export default VoiceRing;
