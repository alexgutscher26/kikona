import { Link } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa6';
import { useColorModeValue } from '../../setup/color-mode';
import { sponsorTiers } from '../../../constants/Sponsors';
import { GITHUB_URL } from '../../../constants/Site';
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
        {hasAny ? 'Supported by' : 'Sponsor Kinora'}
      </h2>
      {hasAny ? (
        <SponsorGrid />
      ) : (
        <p className="ln-sp-empty">
          Kinora is free and open source. Sponsors cover the time it takes to keep every component reviewed, documented
          and shipping — and are credited right here.
        </p>
      )}
      <div className="ln-sp-actions">
        <Link to="/sponsors" className="ln-sp-cta">
          {hasAny ? 'Become a sponsor' : 'See sponsorship options'}
        </Link>
        <a className="ln-sp-star" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <FaGithub size={14} aria-hidden="true" />
          Star on GitHub
        </a>
      </div>
    </section>
  );
};

export default Sponsors;
