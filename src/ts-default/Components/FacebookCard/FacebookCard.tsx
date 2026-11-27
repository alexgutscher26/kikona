'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

import './FacebookCard.css';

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
  <svg className="facebook-card__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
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
      className={cx('facebook-card', className)}
      data-dark={dark ? '' : undefined}
      onKeyDown={event => {
        if (event.key === 'Escape') close();
      }}
    >
      <span className={cx('facebook-card__label', labelClassName)}>{text}</span>
      <span
        ref={triggerRef}
        className="facebook-card__trigger"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={close}
        onFocus={() => setOpen(true)}
        onBlur={event => {
          if (!triggerRef.current?.contains(event.relatedTarget as Node | null)) close();
        }}
      >
        <a
          ref={linkRef}
          className={cx('facebook-card__link', linkClassName)}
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
          className={cx('facebook-card__popover', popoverClassName)}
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
          <div className="facebook-card__cover">
            {bannerUrl ? (
              <img className="facebook-card__banner" src={bannerUrl} alt="Cover" loading="lazy" draggable={false} />
            ) : (
              <div className="facebook-card__banner-fallback" aria-hidden="true" />
            )}
          </div>

          <div className="facebook-card__profile">
            {avatarUrl ? (
              <img
                className="facebook-card__avatar"
                src={avatarUrl}
                alt={`${name} avatar`}
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span className="facebook-card__avatar-fallback" aria-hidden="true">
                {name.charAt(0)}
              </span>
            )}
            <span className="facebook-card__badge">
              <FacebookIcon />
            </span>
          </div>

          <div className="facebook-card__identity">
            <span className="facebook-card__name">{name}</span>
            <span className="facebook-card__meta">
              <strong>{friends}</strong> friends · {mutualFriends} mutual
            </span>
          </div>

          <p className="facebook-card__bio">{bio}</p>
        </motion.div>
      </span>
    </div>
  );
};

export default FacebookCard;
