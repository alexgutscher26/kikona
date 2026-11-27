'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

import './AnimatedTooltip.css';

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
      className={['animated-tooltip', className].filter(Boolean).join(' ')}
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
            className={['animated-tooltip__avatar', avatarClassName].filter(Boolean).join(' ')}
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
              <img src={item.image} alt="" draggable={false} />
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
            className="animated-tooltip__anchor"
            style={{ left: x, bottom: `calc(100% + ${offset}px)` }}
            initial={false}
          >
            <motion.div
              id={tooltipId}
              role="tooltip"
              className={['animated-tooltip__tooltip', tooltipClassName].filter(Boolean).join(' ')}
              style={{ rotate }}
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            >
              <span className="animated-tooltip__name">{active.name}</span>
              {showRole && active.designation ? (
                <span className="animated-tooltip__role">{active.designation}</span>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedTooltip;
