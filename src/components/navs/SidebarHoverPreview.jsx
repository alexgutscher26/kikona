import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useColorMode } from '../setup/color-mode';
import ResponsivePoster from '../common/ResponsivePoster';
import { mediaUrl } from '../../utils/media';

const SidebarHoverPreview = ({ preview, x, y }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoStarted, setVideoStarted] = useState(false);
  const { colorMode } = useColorMode();
  const videoSuffix = colorMode === 'light' ? '-light' : '';
  const items = preview?.items || [];
  const previewKey = preview?.key;
  const itemCount = items.length;
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!previewKey || itemCount < 2 || reduceMotion) return undefined;

    const timeout = window.setTimeout(() => {
      setActiveIndex(current => (current + 1) % itemCount);
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [previewKey, itemCount, reduceMotion, activeIndex]);

  useEffect(() => {
    setActiveIndex(0);
  }, [previewKey]);

  useEffect(() => {
    setVideoStarted(false);
  }, [previewKey, activeIndex]);

  const activeItem = items[activeIndex];
  const activeVideoBase = mediaUrl(activeItem?.videoBase);

  return (
    <AnimatePresence>
      {preview && activeItem && (
        <motion.aside
          className="sidebar-hover-preview"
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <div className="sidebar-hover-preview-media">
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={`${preview.key}-${activeIndex}`}
                className="sidebar-hover-preview-frame"
                initial={{ opacity: 0, filter: 'blur(9px)', scale: 1.025 }}
                animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                exit={{ opacity: 0, filter: 'blur(7px)', scale: 0.985 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeItem.type === 'video' ? (
                  <video src={activeItem.src} autoPlay loop muted playsInline preload="metadata" />
                ) : activeVideoBase ? (
                  <video
                    key={`${activeVideoBase}${videoSuffix}`}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster={`${activeVideoBase}${videoSuffix}.webp`}
                    onPlaying={() => setVideoStarted(true)}
                  >
                    <source src={`${activeVideoBase}${videoSuffix}.webm`} type="video/webm" />
                    <source src={`${activeVideoBase}${videoSuffix}.mp4`} type="video/mp4" />
                  </video>
                ) : null}
                {activeItem.videoBase && !videoStarted ? (
                  <ResponsivePoster base={`${activeVideoBase}${videoSuffix}`} eager />
                ) : null}
                {!activeItem.videoBase && activeItem.type !== 'video' ? (
                  <img
                    src={activeItem.src}
                    alt=""
                    className={activeItem.crop ? `sidebar-hover-preview-crop-${activeItem.crop}` : undefined}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="sidebar-hover-preview-caption">
            <span className="sidebar-hover-preview-title">{preview.title}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={`${preview.key}-label-${activeIndex}`}
                className="sidebar-hover-preview-item"
                initial={{ opacity: 0, filter: 'blur(4px)', y: 2 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(4px)', y: -2 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
              >
                {activeItem.label}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default SidebarHoverPreview;
