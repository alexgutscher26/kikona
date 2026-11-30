'use client';

import { useEffect, useRef } from 'react';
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

import './ImageCompare.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function ImageCompare({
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
}) {
  const reduce = useReducedMotion();
  const containerRef = useRef(null);
  const handleRef = useRef(null);
  const dragging = useRef(false);
  const autoControls = useRef(null);

  const progress = useMotionValue(clamp(initial, 0, 100));
  const smooth = useSpring(progress, { stiffness: 420, damping: 40, mass: 0.6 });
  const clipPath = useMotionTemplate`inset(0 0 0 ${smooth}%)`;
  const left = useMotionTemplate`${smooth}%`;
  const beforeOpacity = useTransform(smooth, value => clamp((value - 5) / 12, 0, 1));
  const afterOpacity = useTransform(smooth, value => clamp((95 - value) / 12, 0, 1));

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

  const update = clientX => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const next = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    progress.set(next);
    onChange?.(next);
  };

  const handlePointerDown = event => {
    if (event.button !== 0) return;
    dragging.current = true;
    autoControls.current?.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    update(event.clientX);
  };

  const handlePointerMove = event => {
    if (!dragging.current && mode !== 'hover') return;
    update(event.clientX);
  };

  const handlePointerUp = event => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handlePointerLeave = () => {
    if (mode === 'hover' && !dragging.current) progress.set(clamp(initial, 0, 100));
  };

  const handleKeyDown = event => {
    const step = event.shiftKey ? 10 : 2;
    let next;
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
      className={['image-compare', className].filter(Boolean).join(' ')}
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
          className={['image-compare__image', beforeClassName].filter(Boolean).join(' ')}
          src={beforeSrc}
          alt={beforeLabel}
          draggable={false}
        />
      ) : null}

      <motion.div className="image-compare__clip" style={{ clipPath }}>
        {afterSrc ? (
          <img
            className={['image-compare__image', afterClassName].filter(Boolean).join(' ')}
            src={afterSrc}
            alt={afterLabel}
            draggable={false}
          />
        ) : null}
      </motion.div>

      <motion.span className="image-compare__label image-compare__label--before" style={{ opacity: beforeOpacity }}>
        {beforeLabel}
      </motion.span>
      <motion.span className="image-compare__label image-compare__label--after" style={{ opacity: afterOpacity }}>
        {afterLabel}
      </motion.span>

      <motion.div className="image-compare__divider" style={{ left }} aria-hidden="true" />

      <motion.div
        ref={handleRef}
        className="image-compare__handle"
        style={{ left }}
        data-hidden={showHandle ? undefined : ''}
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
}
