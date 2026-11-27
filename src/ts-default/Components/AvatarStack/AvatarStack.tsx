'use client';

import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

import './AvatarStack.css';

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
      className={`avatar-stack${className ? ` ${className}` : ''}`}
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
          className="avatar-stack__item"
          variants={variantsFor(index)}
          transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.7 }}
          style={{ zIndex: 20 - index }}
        >
          <span
            className={`avatar-stack__avatar${avatarClassName ? ` ${avatarClassName}` : ''}`}
            role="img"
            aria-label={person.name}
            style={{ background: person.color || GRADIENTS[index % GRADIENTS.length] }}
          >
            {person.src ? (
              <img className="avatar-stack__photo" src={person.src} alt="" loading="lazy" draggable={false} />
            ) : (
              <span className="avatar-stack__initials" aria-hidden="true">
                {initials(person.name)}
              </span>
            )}
            <span className="avatar-stack__tip" aria-hidden="true">
              {person.name}
            </span>
          </span>
        </motion.li>
      ))}

      {showCount && extra > 0 ? (
        <motion.li
          className="avatar-stack__item"
          variants={variantsFor(visible.length)}
          transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.7 }}
          style={{ zIndex: 0 }}
          aria-hidden="true"
        >
          <span className={`avatar-stack__count${countClassName ? ` ${countClassName}` : ''}`}>+{extra}</span>
        </motion.li>
      ) : null}
    </motion.ul>
  );
};

export default AvatarStack;
