'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export interface FacebookCardProps {
  username: string;
  name?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  friends?: number | string;
  mutualFriends?: number | string;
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

const FacebookIcon = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const FacebookCard: React.FC<FacebookCardProps> = ({
  username,
  name = 'Facebook User',
  avatarUrl = '',
  bannerUrl = '',
  bio = 'This is a placeholder bio for Facebook.',
  friends = '1.2K',
  mutualFriends = '12',
  text = 'Connect on',
  linkText = 'Facebook',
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

  const profileUrl = href || `https://facebook.com/${username}`;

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
          <div className="relative -mx-4 -mt-4 h-24 overflow-hidden rounded-t-2xl bg-neutral-100 group-data-[dark]:bg-neutral-900">
            {bannerUrl ? (
              <img
                className="h-full w-full object-cover"
                src={bannerUrl}
                alt="Cover"
                loading="lazy"
                draggable={false}
              />
            ) : (
              <div
                className="h-full w-full bg-gradient-to-r from-blue-100 to-blue-200 group-data-[dark]:from-neutral-800 group-data-[dark]:to-neutral-900"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="relative mb-2 flex items-start justify-between">
            {avatarUrl ? (
              <img
                className="relative z-10 -mt-10 h-[72px] w-[72px] rounded-full border-4 border-white bg-neutral-100 object-cover shadow-sm group-data-[dark]:border-[#121214] group-data-[dark]:bg-neutral-900 group-data-[dark]:shadow-none"
                src={avatarUrl}
                alt={`${name} avatar`}
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span
                className="relative z-10 -mt-10 flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#1877f2] to-[#60a5fa] text-2xl font-bold text-white group-data-[dark]:border-[#121214]"
                aria-hidden="true"
              >
                {name.charAt(0)}
              </span>
            )}
            <span className="mt-2 text-[#1877f2] group-data-[dark]:text-[#4599ff]">
              <FacebookIcon />
            </span>
          </div>

          <div className="flex flex-col text-left">
            <span className="truncate text-sm leading-[1.3] font-semibold">{name}</span>
            <span className="truncate text-[13px] leading-[1.4] text-neutral-500 group-data-[dark]:text-neutral-400">
              <strong className="font-semibold text-neutral-700 group-data-[dark]:text-neutral-200">{friends}</strong>{' '}
              friends · {mutualFriends} mutual
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-left text-sm leading-relaxed text-neutral-700 group-data-[dark]:text-neutral-200">
            {bio}
          </p>
        </motion.div>
      </span>
    </div>
  );
};

export default FacebookCard;
