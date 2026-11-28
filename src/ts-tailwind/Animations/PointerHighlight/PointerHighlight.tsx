'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const ARROW = 'M5 3 19 11.6l-6.1 1.3-3 5.7z';
const TIP_X = 5 / 24;
const TIP_Y = 3 / 24;

const isOnScreen = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;
  const width = window.innerWidth || document.documentElement.clientWidth || 0;
  const height = window.innerHeight || document.documentElement.clientHeight || 0;
  return rect.bottom > 0 && rect.top < height && rect.right > 0 && rect.left < width;
};

const ROOT = 'relative inline-block align-baseline';
const FRAME = 'pointer-events-none absolute';
const OUTLINE = 'block overflow-visible';
const RECT = 'fill-none stroke-linecap-round stroke-linejoin-round';
const POINTER = 'absolute left-full top-full block';

interface PointerHighlightProps {
  children?: ReactNode;
  color?: string;
  strokeWidth?: number;
  radius?: number;
  padding?: number;
  duration?: number;
  pointerColor?: string;
  pointerSize?: number;
  once?: boolean;
  className?: string;
  rectangleClassName?: string;
  pointerClassName?: string;
  style?: CSSProperties;
}

const PointerHighlight = ({
  children,
  color = '#6366f1',
  strokeWidth = 2,
  radius = 10,
  padding = 8,
  duration = 900,
  pointerColor = '#6366f1',
  pointerSize = 20,
  once = true,
  className = '',
  rectangleClassName = '',
  pointerClassName = '',
  style
}: PointerHighlightProps) => {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [shown, setShown] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => {
      const width = root.offsetWidth;
      const height = root.offsetHeight;
      setBox(current => (current.width === width && current.height === height ? current : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let first = 0;
    let second = 0;
    let observer: IntersectionObserver | null = null;

    const cancel = () => {
      if (first) cancelAnimationFrame(first);
      if (second) cancelAnimationFrame(second);
      first = 0;
      second = 0;
    };

    const draw = () => {
      cancel();
      first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setShown(true));
      });
    };

    const stop = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };

    // Hidden or occluded documents never deliver IntersectionObserver entries, so
    // anything already on screen starts drawing from a plain geometry check.
    const onScreen = isOnScreen(root);
    if (onScreen) {
      // A hidden document freezes both frames and the transition clock, so a
      // draw started there would never finish: show the outline outright.
      if (document.hidden) setShown(true);
      else draw();
    }

    if (typeof IntersectionObserver === 'undefined') {
      if (!onScreen) setShown(true);
      return cancel;
    }
    if (once && onScreen) return cancel;

    observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setShown(true);
          if (once) stop();
          return;
        }
        if (!once) setShown(false);
      },
      { threshold: 0.25 }
    );
    observer.observe(root);

    return () => {
      cancel();
      stop();
    };
  }, [once]);

  useEffect(() => {
    if (!shown) {
      setSettled(false);
      return undefined;
    }
    // A backgrounded tab freezes the transition clock, which would leave the draw
    // stuck halfway, so drop the transition once it has had time to finish.
    const timer = setTimeout(() => setSettled(true), Math.max(0, duration) + 250);
    return () => clearTimeout(timer);
  }, [shown, duration]);

  const frameWidth = box.width + padding * 2;
  const frameHeight = box.height + padding * 2;
  const perimeter = Math.max(0, 2 * (frameWidth + frameHeight) - 8 * radius + 2 * Math.PI * radius);
  const half = strokeWidth / 2;

  return (
    <span
      ref={rootRef}
      className={`${ROOT} ${className}`.trim()}
      style={{
        '--ph-color': color,
        '--ph-duration': `${Math.max(0, duration)}ms`,
        '--ph-pointer-delay': `${Math.round(Math.max(0, duration) * 0.6)}ms`,
        ...style
      }}
    >
      {children}
      <span
        className={FRAME}
        aria-hidden="true"
        style={{ left: -padding, top: -padding, width: frameWidth, height: frameHeight }}
      >
        <svg
          className={OUTLINE}
          width={frameWidth}
          height={frameHeight}
          viewBox={`0 0 ${Math.max(1, frameWidth)} ${Math.max(1, frameHeight)}`}
        >
          <rect
            className={`${RECT} motion-reduce:transition-none ${rectangleClassName}`.trim()}
            x={half}
            y={half}
            width={Math.max(0, frameWidth - strokeWidth)}
            height={Math.max(0, frameHeight - strokeWidth)}
            rx={radius}
            ry={radius}
            strokeWidth={strokeWidth}
            style={{
              stroke: color,
              strokeDasharray: perimeter,
              strokeDashoffset: shown ? 0 : perimeter,
              transition: settled
                ? 'none'
                : `stroke-dashoffset ${Math.max(0, duration)}ms cubic-bezier(0.65, 0, 0.35, 1)`
            }}
          />
        </svg>
        <span
          className={`${POINTER} motion-reduce:transition-none ${pointerClassName}`.trim()}
          style={{
            width: pointerSize,
            height: pointerSize,
            marginLeft: -TIP_X * pointerSize,
            marginTop: -TIP_Y * pointerSize,
            color: pointerColor,
            filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35))',
            opacity: shown ? 1 : 0,
            transform: shown ? 'translate(0, 0) scale(1)' : 'translate(-10px, -8px) scale(0.55)',
            transformOrigin: '15% 12%',
            transition: settled
              ? 'none'
              : `transform 520ms cubic-bezier(0.22, 1.36, 0.36, 1) ${Math.round(duration * 0.6)}ms, opacity 220ms ease ${Math.round(duration * 0.6)}ms`
          }}
        >
          <svg viewBox="0 0 24 24" width={pointerSize} height={pointerSize}>
            <path
              d={ARROW}
              fill="currentColor"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </span>
    </span>
  );
};

export default PointerHighlight;
