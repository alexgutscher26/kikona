'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

export interface AvatarPerson {
  name: string;
  src?: string;
  color?: string;
}

export interface AvatarStackProps {
  people?: AvatarPerson[];
  size?: number;
  max?: number;
  overlap?: number;
  expand?: number;
  showCount?: boolean;
  label?: string;
  dark?: boolean;
  className?: string;
  avatarClassName?: string;
  countClassName?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg, #6366f1, #a855f7)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #ec4899, #8b5cf6)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #f43f5e, #f97316)'
];

const initials = (name: string) => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

const AvatarStack: React.FC<AvatarStackProps> = ({
  people = [],
  size = 52,
  max = 4,
  overlap = 14,
  expand = 6,
  showCount = true,
  label = 'Team members',
  dark = false,
  className = '',
  avatarClassName = '',
  countClassName = ''
}) => {
  const reduce = useReducedMotion();
  const list = Array.isArray(people) ? people : [];
  const limit = Math.max(1, Math.floor(Number(max) || 1));
  const visible = list.slice(0, limit);
  const extra = Math.max(0, list.length - visible.length);

  const variantsFor = (index: number): Variants => ({
    rest: { marginLeft: index === 0 ? 0 : -overlap, y: 0 },
    hover: { marginLeft: index === 0 ? 0 : -overlap + expand, y: reduce ? 0 : -4 }
  });

  return (
    <motion.ul
      className={`group relative m-0 flex list-none items-center p-0 pt-1.5 pb-2.5${className ? ` ${className}` : ''}`}
      data-dark={dark ? '' : undefined}
      aria-label={`${label}, ${list.length} ${list.length === 1 ? 'person' : 'people'}`}
      style={
        {
          '--as-size': `${size}px`,
          '--as-ring': dark ? '#121214' : '#ffffff'
        } as React.CSSProperties
      }
      initial="rest"
      animate="rest"
      whileHover={reduce ? undefined : 'hover'}
    >
      {visible.map((person, index) => (
        <motion.li
          key={`${person.name}-${index}`}
          className="relative flex-none"
          variants={variantsFor(index)}
          transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.7 }}
          style={{ zIndex: 20 - index }}
        >
          <span
            className={`group/avatar relative grid select-none place-items-center overflow-visible rounded-full border-[3px] border-[color:var(--as-ring)] font-semibold text-white shadow-[0_6px_16px_rgba(0,0,0,0.18)] transition-[transform,box-shadow] duration-200 hover:z-50 hover:scale-[1.06] hover:shadow-[0_10px_24px_rgba(0,0,0,0.26)] [height:var(--as-size)] [width:var(--as-size)] [font-size:calc(var(--as-size)*0.32)] [letter-spacing:0.02em] [line-height:1]${avatarClassName ? ` ${avatarClassName}` : ''}`}
            role="img"
            aria-label={person.name}
            style={{ background: person.color || GRADIENTS[index % GRADIENTS.length] }}
          >
            {person.src ? (
              <img
                className="h-full w-full rounded-full object-cover"
                src={person.src}
                alt=""
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span className="block pb-px [text-shadow:0_1px_2px_rgba(0,0,0,0.22)]" aria-hidden="true">
                {initials(person.name)}
              </span>
            )}
            <span
              className="pointer-events-none absolute bottom-[calc(100%+9px)] left-1/2 z-[70] -translate-x-1/2 translate-y-1 scale-[0.96] whitespace-nowrap rounded-lg bg-[#18181b] px-2.5 py-1.5 text-[11px] font-medium leading-[1.2] text-[#fafafa] opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.24)] [transform-origin:bottom_center] transition-[opacity,transform] duration-150 group-hover/avatar:translate-y-0 group-hover/avatar:scale-100 group-hover/avatar:opacity-100"
              aria-hidden="true"
            >
              {person.name}
            </span>
          </span>
        </motion.li>
      ))}

      {showCount && extra > 0 ? (
        <motion.li
          className="relative flex-none"
          variants={variantsFor(visible.length)}
          transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.7 }}
          style={{ zIndex: 0 }}
          aria-hidden="true"
        >
          <span
            className={`grid select-none place-items-center rounded-full border-[3px] border-[color:var(--as-ring)] bg-[#18181b] font-semibold text-[#fafafa] shadow-[0_6px_16px_rgba(0,0,0,0.18)] group-data-[dark]:bg-[#fafafa] group-data-[dark]:text-[#18181b] [height:var(--as-size)] [width:var(--as-size)] [font-size:calc(var(--as-size)*0.3)] [letter-spacing:0.01em] [line-height:1]${countClassName ? ` ${countClassName}` : ''}`}
          >
            +{extra}
          </span>
        </motion.li>
      ) : null}
    </motion.ul>
  );
};

export default AvatarStack;
