import { Mail, Rss } from 'lucide-react';

const username = import.meta.env.VITE_NEWSLETTER_USERNAME?.trim();
const newsletterAction = username
  ? `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(username)}`
  : '';

const ChangelogSubscribe = () => (
  <section className="changelog-subscribe" aria-labelledby="changelog-subscribe-title">
    <div className="changelog-subscribe-copy">
      <h2 id="changelog-subscribe-title" className="changelog-subscribe-title">
        Never miss a component
      </h2>
      <p className="changelog-subscribe-text">
        New components and updates, at most a few times a month. RSS works in any reader.
      </p>
    </div>

    <div className="changelog-subscribe-actions">
      <a className="changelog-rss" href="/rss.xml" target="_blank" rel="noreferrer">
        <Rss size={14} aria-hidden="true" />
        RSS feed
      </a>

      {newsletterAction ? (
        <form className="changelog-newsletter" action={newsletterAction} method="post" target="_blank">
          <label className="changelog-newsletter-label" htmlFor="changelog-newsletter-email">
            Email newsletter
          </label>
          <div className="changelog-newsletter-row">
            <input
              id="changelog-newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
            <input type="hidden" name="embed" value="1" />
            <button type="submit">Subscribe</button>
          </div>
          <p className="changelog-newsletter-note">Double opt-in. Unsubscribe anytime.</p>
        </form>
      ) : (
        <a
          className="changelog-newsletter-fallback"
          href="mailto:hello@kinora.dev?subject=Subscribe%20to%20the%20Kinora%20changelog"
        >
          <Mail size={14} aria-hidden="true" />
          Subscribe by email
        </a>
      )}
    </div>
  </section>
);

export default ChangelogSubscribe;
