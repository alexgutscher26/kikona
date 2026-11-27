'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export interface InstagramCardProps {
  username: string;
  name?: string;
  avatarUrl?: string;
  bio?: string;
  posts?: number | string;
  followers?: number | string;
  following?: number | string;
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

const InstagramIcon = () => (
  <svg
    className="h-4 w-4 flex-none fill-current text-fuchsia-500"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
  </svg>
);

const InstagramCard: React.FC<InstagramCardProps> = ({
  username,
  name = 'Instagram User',
  avatarUrl = '',
  bio = 'This is a placeholder bio for Instagram.',
  posts = '120',
  followers = '10K',
  following = '450',
  text = 'Follow me on',
  linkText = 'Instagram',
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

  const profileUrl = href || `https://instagram.com/${username}`;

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
          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-fuchsia-600 p-[2px]">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white group-data-[dark]:bg-[#121214]">
                {avatarUrl ? (
                  <img
                    className="h-12 w-12 rounded-full object-cover"
                    src={avatarUrl}
                    alt={`${name} avatar`}
                    loading="lazy"
                    draggable={false}
                  />
                ) : (
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-lg font-bold text-white"
                    aria-hidden="true"
                  >
                    {name.charAt(0)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm leading-[1.3] font-semibold">@{username}</span>
                <InstagramIcon />
              </div>
              <span className="truncate text-[13px] leading-[1.3] text-neutral-500 group-data-[dark]:text-neutral-400">
                {name}
              </span>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-neutral-600 group-data-[dark]:text-neutral-300">
            <span>
              <strong className="font-semibold text-neutral-900 group-data-[dark]:text-neutral-100">{posts}</strong>{' '}
              posts
            </span>
            <span>
              <strong className="font-semibold text-neutral-900 group-data-[dark]:text-neutral-100">{followers}</strong>{' '}
              followers
            </span>
            <span>
              <strong className="font-semibold text-neutral-900 group-data-[dark]:text-neutral-100">{following}</strong>{' '}
              following
            </span>
          </div>

          <p className="line-clamp-3 text-left text-sm leading-relaxed text-neutral-700 group-data-[dark]:text-neutral-200">
            {bio}
          </p>
        </motion.div>
      </span>
    </div>
  );
};

export default InstagramCard;
