'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

import './InstagramCard.css';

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
  <svg className="instagram-card__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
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
      className={cx('instagram-card', className)}
      data-dark={dark ? '' : undefined}
      onKeyDown={event => {
        if (event.key === 'Escape') close();
      }}
    >
      <span className={cx('instagram-card__label', labelClassName)}>{text}</span>
      <span
        ref={triggerRef}
        className="instagram-card__trigger"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={close}
        onFocus={() => setOpen(true)}
        onBlur={event => {
          if (!triggerRef.current?.contains(event.relatedTarget as Node | null)) close();
        }}
      >
        <a
          ref={linkRef}
          className={cx('instagram-card__link', linkClassName)}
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
          className={cx('instagram-card__popover', popoverClassName)}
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
          <div className="instagram-card__header">
            <div className="instagram-card__ring">
              <div className="instagram-card__ring-inner">
                {avatarUrl ? (
                  <img
                    className="instagram-card__avatar"
                    src={avatarUrl}
                    alt={`${name} avatar`}
                    loading="lazy"
                    draggable={false}
                  />
                ) : (
                  <span className="instagram-card__avatar-fallback" aria-hidden="true">
                    {name.charAt(0)}
                  </span>
                )}
              </div>
            </div>
            <div className="instagram-card__identity">
              <div className="instagram-card__handle-row">
                <span className="instagram-card__username">@{username}</span>
                <InstagramIcon />
              </div>
              <span className="instagram-card__name">{name}</span>
            </div>
          </div>

          <div className="instagram-card__stats">
            <span>
              <strong>{posts}</strong> posts
            </span>
            <span>
              <strong>{followers}</strong> followers
            </span>
            <span>
              <strong>{following}</strong> following
            </span>
          </div>

          <p className="instagram-card__bio">{bio}</p>
        </motion.div>
      </span>
    </div>
  );
};

export default InstagramCard;
