import { Link } from 'react-router-dom';
import { useColorModeValue } from '../../setup/color-mode';
import { sponsorTiers } from '../../../constants/Sponsors';
import './Sponsors.css';

const SponsorCard = ({ sponsor, detailed }) => {
  const imageUrl = useColorModeValue(sponsor.lightImageUrl || sponsor.imageUrl, sponsor.imageUrl);

  return (
    <a className="ln-sp-card" href={sponsor.url} target="_blank" rel="noopener noreferrer">
      <span className="ln-sp-well">
        <img className="ln-sp-logo" src={imageUrl} alt={sponsor.name} loading="lazy" />
      </span>
      {detailed && <span className="ln-sp-name">{sponsor.name}</span>}
    </a>
  );
};

/**
 * Tiered sponsor logos. Used by the landing section and by the sponsors page, so both fill in from
 * `src/constants/Sponsors.js` alone. Tiers with no entries are skipped; with no sponsors at all this
 * renders nothing and the page shows its own empty state.
 */
export const SponsorGrid = ({ detailed = false }) => (
  <>
    {sponsorTiers
      .filter(tier => tier.sponsors.length > 0)
      .map(({ tier, label, sponsors }) => (
        <section className="ln-sp-tier" key={tier} aria-label={label}>
          <h3 className="ln-sp-tier-title">{label}</h3>
          <div className="ln-sp-grid">
            {sponsors.map(sponsor => (
              <SponsorCard key={sponsor.id} sponsor={sponsor} detailed={detailed} />
            ))}
          </div>
        </section>
      ))}
  </>
);

const Sponsors = () => {
  const hasAny = sponsorTiers.some(tier => tier.sponsors.length > 0);

  return (
    <section className="ln-sp" aria-labelledby="ln-sp-title">
      <h2 className="ln-sp-title" id="ln-sp-title">
        Supported by
      </h2>
      {hasAny ? <SponsorGrid /> : <p className="ln-sp-empty">No sponsors yet.</p>}
      <Link to="/sponsors" className="ln-sp-cta">
        Become a sponsor
      </Link>
    </section>
  );
};

export default Sponsors;
