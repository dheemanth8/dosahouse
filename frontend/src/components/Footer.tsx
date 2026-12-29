import { Link } from 'react-router-dom';
import { SITE_SETTINGS } from '../data/siteData';
import { BrandLogo, GableCrest, VegMark } from './Brand';

export function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer id="site-footer" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.85rem' }}>
              <GableCrest stroke="#D4AF37" size={44} />
              <BrandLogo variant="footer" />
            </div>
            <p
              style={{
                margin: '0.85rem 0 1.25rem',
                color: 'rgba(253,248,238,0.68)',
                fontSize: '0.9rem',
                maxWidth: '34ch',
                lineHeight: 1.6,
              }}
            >
              Pure vegetarian South Indian tiffins served fresh every morning and evening — ghee
              pongal, crisp dosas, and filter coffee in Allagadda.
            </p>
            <VegMark onDark />
          </div>

          <div className="footer-col">
            <h4>Dine &amp; Explore</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/menu">Full Menu (78 Items)</Link></li>
              <li><Link to="/about">Our Story</Link></li>
              <li><Link to="/smart-card">Smart Card</Link></li>
              <li><Link to="/contact">Visit &amp; Directions</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Service Hours</h4>
            <ul style={{ color: 'rgba(253,248,238,0.72)', fontSize: '0.88rem' }}>
              <li>{SITE_SETTINGS.hours_morning}</li>
              <li>{SITE_SETTINGS.hours_evening}</li>
              <li>{SITE_SETTINGS.seating}</li>
              <li>Parcel: ₹{SITE_SETTINGS.parcel_charge} extra each</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Smart Card &amp; Maps</h4>
            <ul>
              <li><Link to="/smart-card">Check My Card</Link></li>
              <li><Link to="/qr">Register New Card</Link></li>
              <li>
                <a href={SITE_SETTINGS.maps_url} target="_blank" rel="noopener noreferrer">
                  Google Maps Directions ↗
                </a>
              </li>
              <li>
                <button type="button" className="footer-replay-btn" onClick={onReplayIntro}>
                  Replay Opening Intro ↺
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            marginTop: '2rem',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(253,248,238,0.1)',
            fontSize: '0.72rem',
            color: 'rgba(253,248,238,0.52)',
            textAlign: 'center',
            letterSpacing: '0.03em',
          }}
        >
          *Note: Dish and scene images shown on this website are AI-generated for representation purposes only.
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Raja’s Dosa House · Est. {SITE_SETTINGS.established_year}
          </span>
          <span>Allagadda · NH-40 Route to Tirumala</span>
        </div>
      </div>
    </footer>
  );
}
