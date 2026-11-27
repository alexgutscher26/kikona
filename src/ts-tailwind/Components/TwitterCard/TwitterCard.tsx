'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export interface TwitterProfileData {
  name?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  following?: number | string;
  followers?: number | string;
  joinedDate?: string;
  location?: string;
  website?: string;
}

export interface TwitterCardProps {
  username: string;
  name?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  staticCard?: boolean;
  joinedDate?: string;
  year?: number | string;
  profileData?: TwitterProfileData;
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

interface Profile {
  name: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  following: number | string;
  followers: number | string;
  joinedDate: string;
  location: string;
  website: string;
}

const cx = (...values: Array<string | undefined | false>) => values.filter(Boolean).join(' ');

const formatCount = (count: number | string) => {
  if (typeof count === 'string') return count;
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(count);
};

const websiteLabel = (website: string) => {
  if (!website) return '';
  try {
    const url = new URL(website);
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '');
    return `${url.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return website.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
};

const XIcon = () => (
  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const PinIcon = () => (
  <svg
    className="h-3.5 w-3.5 flex-none"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const LinkIcon = () => (
  <svg
    className="h-3.5 w-3.5 flex-none"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    className="h-3.5 w-3.5 flex-none"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    focusable="false"
  >
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
  </svg>
);

const TwitterCard: React.FC<TwitterCardProps> = ({
  username,
  name = 'Twitter User',
  avatarUrl = '',
  bannerUrl = '',
  staticCard = false,
  joinedDate = '',
  year = 2026,
  profileData,
  text = 'Follow me on',
  linkText = 'X',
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
  const [profile, setProfile] = useState<Profile>({
    name: profileData?.name || name,
    avatarUrl: profileData?.avatarUrl || avatarUrl,
    bannerUrl: profileData?.bannerUrl || bannerUrl,
    bio: profileData?.bio || "This user hasn't added a bio yet.",
    following: profileData?.following ?? 0,
    followers: profileData?.followers ?? 0,
    joinedDate: profileData?.joinedDate || joinedDate || `Joined ${year}`,
    location: profileData?.location || '',
    website: profileData?.website || ''
  });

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

  useEffect(() => {
    const fallback: Profile = {
      name: profileData?.name || name,
      avatarUrl: profileData?.avatarUrl || avatarUrl,
      bannerUrl: profileData?.bannerUrl || bannerUrl,
      bio: profileData?.bio || "This user hasn't added a bio yet.",
      following: profileData?.following ?? 0,
      followers: profileData?.followers ?? 0,
      joinedDate: profileData?.joinedDate || joinedDate || `Joined ${year}`,
      location: profileData?.location || '',
      website: profileData?.website || ''
    };

    setProfile(fallback);
    if (profileData) return undefined;

    const controller = new AbortController();
    let active = true;

    fetch(`https://api.fxtwitter.com/${encodeURIComponent(username)}`, { signal: controller.signal })
      .then(response => response.json())
      .then(data => {
        if (!active || data.code !== 200 || !data.user) return;
        const user = data.user;
        setProfile({
          name: user.name || name,
          avatarUrl: (user.avatar_url || '').replace('_normal', '_400x400') || avatarUrl || '',
          bannerUrl: user.banner_url || bannerUrl || '',
          bio: user.description || "This user hasn't added a bio yet.",
          following: user.following ?? 0,
          followers: user.followers ?? 0,
          joinedDate: user.joined
            ? `Joined ${new Date(user.joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
            : joinedDate || `Joined ${year}`,
          location: user.location || '',
          website: user.website?.url || user.website || ''
        });
      })
      .catch(() => {});

    return () => {
      active = false;
      controller.abort();
    };
  }, [username, name, avatarUrl, bannerUrl, joinedDate, year, profileData]);

  const profileUrl = href || `https://x.com/${username}`;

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

  const cardContent = (
    <>
      <div className="relative -mx-4 -mt-4 h-24 overflow-hidden rounded-t-2xl bg-neutral-100 group-data-[dark]:bg-neutral-900">
        {profile.bannerUrl ? (
          <img
            className="h-full w-full object-cover"
            src={profile.bannerUrl}
            alt="Profile banner"
            loading="lazy"
            draggable={false}
          />
        ) : (
          <div
            className="h-full w-full bg-gradient-to-r from-neutral-200 to-neutral-300 group-data-[dark]:from-neutral-800 group-data-[dark]:to-neutral-900"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="relative mb-2 flex items-start justify-between">
        {profile.avatarUrl ? (
          <img
            className="relative z-10 -mt-8 h-16 w-16 rounded-full border-4 border-white bg-neutral-100 object-cover shadow-md group-data-[dark]:border-[#121214] group-data-[dark]:bg-neutral-900 group-data-[dark]:shadow-none"
            src={profile.avatarUrl}
            alt={`${profile.name} avatar`}
            loading="lazy"
            draggable={false}
          />
        ) : (
          <span
            className="relative z-10 -mt-8 flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-neutral-800 to-neutral-500 text-[22px] font-bold text-white group-data-[dark]:border-[#121214]"
            aria-hidden="true"
          >
            {profile.name.charAt(0)}
          </span>
        )}
        <span className="mt-2 text-neutral-400 transition-colors hover:text-neutral-900 group-data-[dark]:text-neutral-500 group-data-[dark]:hover:text-neutral-200">
          <XIcon />
        </span>
      </div>

      <div className="flex flex-col text-left">
        <span className="truncate text-base leading-snug font-semibold text-neutral-900 group-data-[dark]:text-white">
          {profile.name}
        </span>
        <a
          className="truncate text-sm text-neutral-500 no-underline transition-colors hover:text-neutral-800 group-data-[dark]:text-neutral-400 group-data-[dark]:hover:text-neutral-200"
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{username}
        </a>
      </div>

      <p className="mt-2 line-clamp-3 text-left text-sm leading-relaxed text-neutral-900 group-data-[dark]:text-neutral-100">
        {profile.bio}
      </p>

      {(profile.location || profile.website || profile.joinedDate) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500 group-data-[dark]:text-neutral-400">
          {profile.location ? (
            <span className="flex items-center gap-1.5">
              <PinIcon />
              <span>{profile.location}</span>
            </span>
          ) : null}
          {profile.website ? (
            <span className="flex items-center gap-1.5">
              <LinkIcon />
              <a
                className="text-blue-500 no-underline hover:text-blue-600 hover:underline group-data-[dark]:text-sky-400 group-data-[dark]:hover:text-sky-300"
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                {websiteLabel(profile.website)}
              </a>
            </span>
          ) : null}
          {profile.joinedDate ? (
            <span className="flex items-center gap-1.5">
              <CalendarIcon />
              <span>{profile.joinedDate}</span>
            </span>
          ) : null}
        </div>
      )}

      <div className="mt-2 flex gap-4 text-left text-sm text-neutral-500 group-data-[dark]:text-neutral-400">
        <span className="flex gap-1">
          <strong className="font-bold text-neutral-900 group-data-[dark]:text-white">
            {formatCount(profile.following)}
          </strong>
          <span>Following</span>
        </span>
        <span className="flex gap-1">
          <strong className="font-bold text-neutral-900 group-data-[dark]:text-white">
            {formatCount(profile.followers)}
          </strong>
          <span>Followers</span>
        </span>
      </div>
    </>
  );

  const surfaceClasses =
    'group w-80 max-w-[calc(100vw-32px)] rounded-2xl border border-dashed border-neutral-300 bg-white/95 p-4 text-left text-neutral-900 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28),0_2px_8px_rgba(0,0,0,0.06)] backdrop-blur-md data-[dark]:border-[#2e2e2e] data-[dark]:bg-[rgba(18,18,20,0.9)] data-[dark]:text-[#f5f5f5] data-[dark]:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.75),0_2px_8px_rgba(0,0,0,0.25)]';

  if (staticCard) {
    return (
      <div className={cx(surfaceClasses, className)} data-dark={dark ? '' : undefined}>
        {cardContent}
      </div>
    );
  }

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
            surfaceClasses,
            "absolute bottom-[calc(100%+16px)] left-1/2 z-50 -ml-40 after:absolute after:top-full after:left-0 after:h-[18px] after:w-full after:content-['']",
            popoverClassName
          )}
          data-dark={dark ? '' : undefined}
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
          {cardContent}
        </motion.div>
      </span>
    </div>
  );
};

export default TwitterCard;
