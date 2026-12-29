import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandLogo, VegMark } from './Brand';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'Story' },
  { to: '/contact', label: 'Visit' },
];

export function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const darkTop =
    normalizedPath === '/' || normalizedPath === '/smart-card' || normalizedPath === '/qr';
  const onLight = !darkTop && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, [drawerOpen]);

  return (
    <>
      <header
        id="site-header"
        className={`site-header ${onLight ? 'is-light' : ''} ${scrolled ? 'is-scrolled' : ''}`}
      >
        <div className="nav-inner">
          <Link to="/" className="nav-brand-link" aria-label="Raja's Dosa House Home">
            <BrandLogo variant="nav" onLight={onLight} />
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link ${normalizedPath === item.to ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <Link to="/smart-card" className="btn btn--turmeric btn--sm">
              Smart Card · 5–10%
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-drawer ${drawerOpen ? 'is-open' : ''}`}
        aria-hidden={!drawerOpen}
        data-lenis-prevent
      >
        <div className="mobile-drawer-head">
          <BrandLogo variant="nav" />
          <button
            type="button"
            className="modal-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className="mobile-drawer-links" aria-label="Mobile navigation">
          {[...NAV_ITEMS, { to: '/smart-card', label: 'Smart Card' }].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={normalizedPath === item.to ? 'is-active' : ''}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mobile-drawer-foot">
          <div>
            <VegMark onDark label="Pure Veg · Est. 2023" />
          </div>
          <Link to="/qr">Get Smart Card</Link>
        </div>
      </div>
    </>
  );
}
