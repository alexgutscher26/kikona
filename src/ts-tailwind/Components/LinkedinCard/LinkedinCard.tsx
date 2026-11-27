'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export interface LinkedinCardProps {
  username: string;
  name?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  headline?: string;
  connections?: number | string;
  location?: string;
  text?: string;
  linkText?: string;
  href?: string;
  enableLinkTilt?: boolean;
  linkTiltMaxRotate?: number;
  enableCardTilt?: boolean;
  cardTiltMaxRotate?: number;
  dark?: boolean;
  className?: string;
  popoverClassName?: string;
  linkClassName?: string;
  labelClassName?: string;
}

const cx = (...values: Array<string | undefined | false>) => values.filter(Boolean).join(' ');

const LinkedinIcon = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const LinkedinCard: React.FC<LinkedinCardProps> = ({
  username,
  name = 'LinkedIn User',
  avatarUrl = '',
  bannerUrl = '',
  headline = 'Software Engineer',
  connections = '500+',
  location = 'San Francisco, CA',
  text = 'Connect on',
  linkText = 'LinkedIn',
  href = '',
  enableLinkTilt = true,
  linkTiltMaxRotate = 5,
  enableCardTilt = true,
  cardTiltMaxRotate = 5,
  dark = false,
  className = '',
  popoverClassName = '',
  linkClassName = '',
  labelClassName = ''
}) => {
  const [open, setOpen] = useState(false);
  const [hoverType, setHoverType] = useState<'none' | 'link' | 'card'>('none');

  const linkRef = useRef<HTMLAnchorElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(springY, value => {
    const max = hoverType === 'link' ? linkTiltMaxRotate : cardTiltMaxRotate;
    return max - ((value + 20) / 40) * (2 * max);
  });
  const rotateY = useTransform(springX, value => {
    const max = hoverType === 'link' ? linkTiltMaxRotate : cardTiltMaxRotate;
    return -max + ((value + 20) / 40) * (2 * max);
  });

  const profileUrl = href || `https://linkedin.com/in/${username}`;

  const resetTilt = () => {
    setHoverType('none');
    x.set(0);
    y.set(0);
  };

  const track = (event: React.PointerEvent<HTMLElement>, element: HTMLElement | null, enabled: boolean) => {
    if (!enabled || !element) {
      x.set(0);
      y.set(0);
      return;
    }
    const rect = element.getBoundingClientRect();
    x.set(((event.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 20);
    y.set(((event.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * 20);
  };

  const close = () => {
    setOpen(false);
    resetTilt();
  };

  return (
    <div
      className={cx(
        'group relative inline-flex items-center gap-1.5 [color:inherit] [font-family:inherit] text-[15px] leading-[1.4]',
        className
      )}
      data-dark={dark ? '' : undefined}
      onKeyDown={event => {
        if (event.key === 'Escape') close();
      }}
    >
      <span className={cx('opacity-[0.78]', labelClassName)}>{text}</span>
      <span
        ref={triggerRef}
        className="relative inline-flex"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={close}
        onFocus={() => setOpen(true)}
        onBlur={event => {
          if (!triggerRef.current?.contains(event.relatedTarget as Node | null)) close();
        }}
      >
        <a
          ref={linkRef}
          className={cx(
            'cursor-pointer rounded font-semibold text-inherit no-underline underline-offset-[3px] hover:underline focus-visible:[outline:2px_solid_currentColor] focus-visible:[outline-offset:4px]',
            linkClassName
          )}
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onPointerEnter={() => setHoverType('link')}
          onPointerMove={event => track(event, linkRef.current, enableLinkTilt)}
        >
          {linkText}
        </a>

        <motion.div
          ref={cardRef}
          className={cx(
            "absolute bottom-[calc(100%+16px)] left-1/2 z-50 -ml-40 w-80 max-w-[calc(100vw-32px)] rounded-2xl border border-dashed border-neutral-300 bg-white/95 p-4 text-left text-neutral-900 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28),0_2px_8px_rgba(0,0,0,0.06)] backdrop-blur-md after:absolute after:top-full after:left-0 after:h-[18px] after:w-full after:content-[''] group-data-[dark]:border-[#2e2e2e] group-data-[dark]:bg-[rgba(18,18,20,0.9)] group-data-[dark]:text-[#f5f5f5] group-data-[dark]:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.25)]",
            popoverClassName
          )}
          initial="hidden"
          animate={open ? 'visible' : 'hidden'}
          variants={{
            hidden: {
              opacity: 0,
              y: 6,
              scale: 0.98,
              filter: 'blur(2px)',
              pointerEvents: 'none',
              transformOrigin: 'bottom center',
              transition: { duration: 0.15, ease: 'easeIn' }
            },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              pointerEvents: 'auto',
              transformOrigin: 'bottom center',
              transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
            }
          }}
          style={{
            x: springX,
            rotateX,
            rotateY,
            transformPerspective: 1000,
            transformStyle: 'preserve-3d'
          }}
          onPointerEnter={() => setHoverType('card')}
          onPointerMove={event => track(event, cardRef.current, enableCardTilt)}
        >
          <div className="relative -mx-4 -mt-4 h-20 overflow-hidden rounded-t-2xl bg-neutral-200 group-data-[dark]:bg-neutral-800">
            {bannerUrl ? (
              <img
                className="h-full w-full object-cover"
                src={bannerUrl}
                alt="Banner"
                loading="lazy"
                draggable={false}
              />
            ) : (
              <div
                className="h-full w-full bg-gradient-to-r from-sky-100 to-blue-200 group-data-[dark]:from-gray-800 group-data-[dark]:to-gray-900"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="relative flex items-start justify-between">
            {avatarUrl ? (
              <img
                className="relative z-10 -mt-10 h-20 w-20 rounded-full border-4 border-white bg-white object-cover group-data-[dark]:border-[#121214] group-data-[dark]:bg-neutral-950"
                src={avatarUrl}
                alt={`${name} avatar`}
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span
                className="relative z-10 -mt-10 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#0a66c2] to-[#38bdf8] text-[26px] font-bold text-white group-data-[dark]:border-[#121214]"
                aria-hidden="true"
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="mt-2 text-[#0a66c2] group-data-[dark]:text-[#70b5f9]">
              <LinkedinIcon />
            </span>
          </div>

          <div className="mt-2 flex flex-col text-left">
            <span className="truncate text-lg leading-tight font-semibold text-neutral-900 group-data-[dark]:text-white">
              {name}
            </span>
            <p className="mt-1 line-clamp-2 text-sm text-neutral-600 group-data-[dark]:text-neutral-400">{headline}</p>
            <p className="mt-1 truncate text-xs text-neutral-500 group-data-[dark]:text-neutral-500">{location}</p>
            <p className="mt-2 text-xs font-semibold text-neutral-900 group-data-[dark]:text-neutral-300">
              {connections} connections
            </p>
          </div>
        </motion.div>
      </span>
    </div>
  );
};

export default LinkedinCard;
