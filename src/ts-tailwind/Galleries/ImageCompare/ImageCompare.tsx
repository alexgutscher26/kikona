'use client';

import React, { useEffect, useRef } from 'react';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react';

export interface ImageCompareProps {
  beforeSrc?: string;
  afterSrc?: string;
  beforeLabel?: string;
  afterLabel?: string;
  initial?: number;
  mode?: 'hover' | 'drag';
  showHandle?: boolean;
  autoPlay?: boolean;
  duration?: number;
  dark?: boolean;
  label?: string;
  onChange?: (value: number) => void;
  className?: string;
  beforeClassName?: string;
  afterClassName?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const ImageCompare: React.FC<ImageCompareProps> = ({
  beforeSrc = '',
  afterSrc = '',
  beforeLabel = 'Before',
  afterLabel = 'After',
  initial = 50,
  mode = 'hover',
  showHandle = true,
  autoPlay = false,
  duration = 5,
  dark = false,
  label = 'Image comparison',
  onChange,
  className = '',
  beforeClassName = '',
  afterClassName = ''
}) => {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const autoControls = useRef<ReturnType<typeof animate> | null>(null);

  const progress = useMotionValue(clamp(initial, 0, 100));
  const smooth = useSpring(progress, { stiffness: 420, damping: 40, mass: 0.6 });
  const clipPath = useMotionTemplate`inset(0 0 0 ${smooth}%)`;
  const left = useMotionTemplate`${smooth}%`;
  const beforeOpacity = useTransform(smooth, (value: number) => clamp((value - 5) / 12, 0, 1));
  const afterOpacity = useTransform(smooth, (value: number) => clamp((95 - value) / 12, 0, 1));

  useMotionValueEvent(smooth, 'change', value => {
    if (handleRef.current) handleRef.current.setAttribute('aria-valuenow', String(Math.round(value)));
  });

  useEffect(() => {
    if (!autoPlay || reduce) return undefined;
    const controls = animate(progress, [0, 100], {
      duration: Math.max(1, duration),
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'reverse'
    });
    autoControls.current = controls;
    return () => {
      controls.stop();
      autoControls.current = null;
    };
  }, [autoPlay, duration, progress, reduce]);

  const update = (clientX: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const next = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    progress.set(next);
    onChange?.(next);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragging.current = true;
    autoControls.current?.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    update(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current && mode !== 'hover') return;
    update(event.clientX);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (mode === 'hover' && !dragging.current) progress.set(clamp(initial, 0, 100));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    let next: number;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = progress.get() - step;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = progress.get() + step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 100;
    else return;
    event.preventDefault();
    autoControls.current?.stop();
    next = clamp(next, 0, 100);
    progress.set(next);
    onChange?.(next);
  };

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[16/10] w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-zinc-950 select-none ${className}`}
      data-dark={dark ? '' : undefined}
      data-mode={mode}
      role="group"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      {beforeSrc ? (
        <img
          className={`pointer-events-none absolute inset-0 block h-full w-full object-cover ${beforeClassName}`}
          src={beforeSrc}
          alt={beforeLabel}
          draggable={false}
        />
      ) : null}

      <motion.div className="absolute inset-0 will-change-[clip-path]" style={{ clipPath }}>
        {afterSrc ? (
          <img
            className={`pointer-events-none absolute inset-0 block h-full w-full object-cover ${afterClassName}`}
            src={afterSrc}
            alt={afterLabel}
            draggable={false}
          />
        ) : null}
      </motion.div>

      <motion.span
        className="pointer-events-none absolute top-3.5 left-3.5 z-[2] rounded-full border border-white/20 bg-zinc-950/50 px-2.5 py-[5px] text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-zinc-50 uppercase backdrop-blur-md"
        style={{ opacity: beforeOpacity }}
      >
        {beforeLabel}
      </motion.span>
      <motion.span
        className="pointer-events-none absolute top-3.5 right-3.5 z-[2] rounded-full border border-white/20 bg-zinc-950/50 px-2.5 py-[5px] text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-zinc-50 uppercase backdrop-blur-md"
        style={{ opacity: afterOpacity }}
      >
        {afterLabel}
      </motion.span>

      <motion.div
        className="pointer-events-none absolute top-0 bottom-0 z-[2] -ml-px w-0.5 bg-white/90 shadow-[0_0_16px_rgba(0,0,0,0.35)]"
        style={{ left }}
        aria-hidden="true"
      />

      <motion.div
        ref={handleRef}
        className={`absolute top-1/2 z-[3] -mt-[23px] -ml-[23px] grid h-[46px] w-[46px] cursor-grab place-items-center rounded-full border border-white/85 bg-white/95 text-zinc-900 shadow-[0_2px_6px_rgba(0,0,0,0.24),0_10px_26px_rgba(0,0,0,0.28)] transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-indigo-300 active:scale-[0.97] ${
          dark ? 'border-zinc-900/90 bg-zinc-900/90 text-zinc-50' : ''
        } ${showHandle ? '' : 'pointer-events-none opacity-0 focus-visible:opacity-100'}`}
        style={{ left }}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamp(initial, 0, 100))}
        onKeyDown={handleKeyDown}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9 6 4 12l5 6M15 6l5 6-5 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  );
};

export default ImageCompare;
