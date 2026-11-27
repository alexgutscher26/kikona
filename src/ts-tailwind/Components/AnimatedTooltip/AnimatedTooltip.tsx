'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

export interface AnimatedTooltipItem {
  id?: string | number;
  name: string;
  designation?: string;
  image?: string;
}

export interface AnimatedTooltipProps {
  items?: AnimatedTooltipItem[];
  size?: number;
  overlap?: number;
  followCursor?: boolean;
  offset?: number;
  showRole?: boolean;
  dark?: boolean;
  label?: string;
  className?: string;
  avatarClassName?: string;
  tooltipClassName?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const AnimatedTooltip: React.FC<AnimatedTooltipProps> = ({
  items = [],
  size = 72,
  overlap = 18,
  followCursor = true,
  offset = 26,
  showRole = true,
  dark = false,
  label = 'Team members',
  className = '',
  avatarClassName = '',
  tooltipClassName = ''
}) => {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(0);
  const [active, setActive] = useState<AnimatedTooltipItem | null>(null);
  const rawX = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 30, mass: 0.5 });
  const rotate = useTransform(x, (value: number) => (reduce ? 0 : clamp((value - widthRef.current / 2) * 0.04, -9, 9)));
  const tooltipId = useId();

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const measure = () => {
      widthRef.current = element.getBoundingClientRect().width;
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const moveTo = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(clamp(clientX - rect.left, -10, rect.width + 10));
  };

  const showAt = (item: AnimatedTooltipItem, element: HTMLButtonElement, clientX: number | null) => {
    setActive(item);
    if (!followCursor || clientX == null) {
      const rect = element.getBoundingClientRect();
      const parent = containerRef.current?.getBoundingClientRect();
      if (parent) rawX.set(rect.left - parent.left + rect.width / 2);
      return;
    }
    moveTo(clientX);
  };

  const hide = () => setActive(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return;
    hide();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  const activeId = active ? (active.id ?? active.name) : null;

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center isolate ${className}`}
      data-dark={dark ? '' : undefined}
      role="group"
      aria-label={label}
      onPointerLeave={hide}
      onKeyDown={handleKeyDown}
    >
      {items.map((item, index) => {
        const isActive = activeId === (item.id ?? item.name);
        return (
          <button
            key={item.id ?? item.name}
            type="button"
            className={`relative box-border block shrink-0 overflow-hidden rounded-full border-2 border-white bg-zinc-200 text-sm font-semibold text-zinc-600 shadow-[0_4px_14px_rgba(15,23,42,0.18)] transition-transform duration-200 hover:-translate-y-[3px] hover:shadow-[0_10px_22px_rgba(15,23,42,0.22)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-indigo-400 ${
              dark ? 'border-zinc-900 bg-zinc-800 text-zinc-300' : ''
            } ${avatarClassName}`}
            style={{
              width: size,
              height: size,
              marginLeft: index === 0 ? 0 : -overlap,
              zIndex: isActive ? 3 : 1
            }}
            aria-label={item.designation ? `${item.name}, ${item.designation}` : item.name}
            aria-describedby={isActive ? tooltipId : undefined}
            onPointerEnter={event => showAt(item, event.currentTarget, event.clientX)}
            onPointerMove={event => {
              if (followCursor) moveTo(event.clientX);
            }}
            onFocus={event => showAt(item, event.currentTarget, null)}
            onBlur={hide}
          >
            {item.image ? (
              <img
                src={item.image}
                alt=""
                draggable={false}
                className="pointer-events-none block h-full w-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{item.name.charAt(0)}</span>
            )}
          </button>
        );
      })}

      <AnimatePresence>
        {active ? (
          <motion.div
            key="anchor"
            className="pointer-events-none absolute z-40 -translate-x-1/2"
            style={{ left: x, bottom: `calc(100% + ${offset}px)` }}
            initial={false}
          >
            <motion.div
              id={tooltipId}
              role="tooltip"
              className={`pointer-events-none relative flex origin-bottom flex-col gap-0.5 rounded-[10px] bg-zinc-900 px-[11px] py-[7px] whitespace-nowrap text-zinc-50 shadow-[0_12px_30px_rgba(2,6,23,0.28)] after:absolute after:top-[calc(100%-4px)] after:left-1/2 after:-ml-1 after:h-2 after:w-2 after:rotate-45 after:bg-inherit after:content-[''] ${
                dark ? 'bg-zinc-50 text-zinc-900 shadow-[0_12px_30px_rgba(2,6,23,0.35)]' : ''
              } ${tooltipClassName}`}
              style={{ rotate }}
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            >
              <span className="text-[12.5px] font-semibold leading-tight tracking-[0.01em]">{active.name}</span>
              {showRole && active.designation ? (
                <span className={`text-[11px] leading-snug ${dark ? 'text-zinc-600' : 'text-zinc-50/60'}`}>
                  {active.designation}
                </span>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedTooltip;
