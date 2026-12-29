import { Link } from 'react-router-dom';
import { PageHero3D } from '../components/PageHero3D';
import { SITE_SETTINGS } from '../data/siteData';

export function AboutPage() {
  return (
    <div className="page-view">
      <PageHero3D
        eyebrow={`Our Heritage · Est. ${SITE_SETTINGS.established_year}`}
        titleTop="OUR"
        titleBottom="STORY."
        lead="A focused, pure vegetarian South Indian dining house shaped by morning devotion, honest ingredients, and Andhra hospitality."
        primaryPlate={{ src: '/images/sambar-idly-vada.jpg', alt: 'Sambar Idly Vada' }}
        secondaryPlate={{ src: '/images/ghee-pongal.jpg', alt: 'Pure Ghee Pongal' }}
      />

      <section className="section section--ivory">
        <div className="container editorial-intro-grid">
          <div data-reveal="clip">
            <div className="editorial-photo-wrap editorial-photo-wrap--tall tilt-3d-surface" data-tilt="6">
              <img
                src="/images/sambar-idly-vada.jpg"
                alt="Sambar Idly Vada prepared fresh daily"
                loading="lazy"
              />
            </div>
          </div>
          <div data-reveal="" data-delay="1">
            <div className="eyebrow">Philosophy</div>
            <h2 className="display-md" style={{ margin: '0.75rem 0 1.25rem' }}>
              Pure vegetarian craft, never hurried.
            </h2>
            <p className="lead-copy">
              Founded in 2023 in Allagadda, Raja’s Dosa House began with a quiet belief: everyday
              tiffins deserve the same pride as fine dining. Our batter ferments naturally
              overnight, our gun-powder podi is blended with roasted spices, and every morning batch
              of Pure Ghee Pongal is prepared in limited quantities so the final bowl tastes as
              vibrant as the first.
            </p>
            <div className="pull-stat-row">
              <div className="pull-stat">
                <strong>100%</strong>
                <span>Pure Veg</span>
              </div>
              <div className="pull-stat">
                <strong>78</strong>
                <span>Dishes &amp; Brews</span>
              </div>
              <div className="pull-stat">
                <strong>5–10%</strong>
                <span>Wallet Cashback</span>
              </div>
            </div>
            <div style={{ marginTop: '2.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn--maroon">
                Explore Menu
              </Link>
              <Link to="/smart-card" className="btn btn--turmeric">
                Join Smart Card
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--maroon">
        <div className="container">
          <div className="section-header-split" data-reveal="">
            <div>
              <div className="eyebrow eyebrow--turmeric">The Space &amp; Journey</div>
              <h2 className="display-lg" style={{ marginTop: '0.75rem', color: 'var(--ivory)' }}>
                Built for families &amp;{' '}
                <span className="editorial-italic" style={{ color: 'var(--turmeric)' }}>
                  highway pilgrims.
                </span>
              </h2>
            </div>
            <p className="lead-copy" style={{ color: 'rgba(253,248,238,0.78)' }}>
              Whether you live around the corner or are driving from Hyderabad towards Tirumala
              before dawn, you will always find indoor and outdoor seating, spotless kitchens, and
              warm plates ready on arrival.
            </p>
          </div>
          <div className="tirumala-hero-frame tilt-3d-surface" data-reveal="clip" data-tilt="4">
            <img
              src="/images/tirumala-highway.jpg"
              alt="NH-40 highway route towards Tirumala"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
