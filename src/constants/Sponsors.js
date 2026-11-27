import { GITHUB_URL } from './Site';

// Sponsors shown on /sponsors and on the landing page.
// Add your own entries here — each one needs id, name, imageUrl (and optionally lightImageUrl) and url —
// and they appear in the matching tier on both surfaces. Leave a tier empty and it is simply skipped.
export const diamondSponsors = [];

export const platinumSponsors = [];

export const silverSponsors = [];

export const sponsorTiers = [
  { tier: 'diamond', label: 'Diamond', sponsors: diamondSponsors },
  { tier: 'platinum', label: 'Platinum', sponsors: platinumSponsors },
  { tier: 'silver', label: 'Silver', sponsors: silverSponsors }
];

export const allSponsors = sponsorTiers.flatMap(tier => tier.sponsors);

export const hasSponsors = () => allSponsors.length > 0;

// Where "Become a sponsor" sends people. Swap this for a mailto: or a form once there is a dedicated
// sponsorship address; it falls back to the repository so the call to action is never a dead link.
export const SPONSOR_CONTACT_URL = GITHUB_URL;
