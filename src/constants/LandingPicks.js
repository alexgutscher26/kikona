/**
 * Curated overrides for the landing surfaces. Values are manifest paths (`item.path`), not names,
 * so a rename fails the consistency test instead of silently dropping a pick.
 *
 * Anything listed here comes first; the derived newest components fill the remaining slots. Omit a
 * category to keep it entirely derived. `scripts/consistency.test.js` checks that every path is a
 * visible component in the category it is filed under, and rejects duplicates.
 */

/** Features marquee rows (`marqueeRows` in `src/utils/landingPicks.js`). */
export const MARQUEE_PICKS = {
  Backgrounds: [
    '/backgrounds/soft-aurora',
    '/backgrounds/silk',
    '/backgrounds/galaxy',
    '/backgrounds/particles',
    '/backgrounds/hyperspeed',
    '/backgrounds/lightfall',
    '/backgrounds/orb',
    '/backgrounds/prismatic-burst'
  ],
  Animations: [
    '/animations/click-spark',
    '/animations/magnet',
    '/animations/target-cursor',
    '/animations/electric-border',
    '/animations/laser-flow',
    '/animations/ghost-cursor',
    '/animations/pixel-transition',
    '/animations/glare-hover'
  ]
};

/** 404 category preview decks (`categoryPreviews` in `src/utils/landingPicks.js`, max five each). */
export const CATEGORY_PREVIEW_PICKS = {
  Backgrounds: [
    '/backgrounds/soft-aurora',
    '/backgrounds/galaxy',
    '/backgrounds/silk',
    '/backgrounds/particles',
    '/backgrounds/hyperspeed'
  ]
};
