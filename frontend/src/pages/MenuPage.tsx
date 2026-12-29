import { useState } from 'react';
import { Link } from 'react-router-dom';
import { VegMark } from '../components/Brand';
import { MenuBook3D } from '../components/MenuBook3D';
import { PageHero3D } from '../components/PageHero3D';
import { MENU_CATEGORIES, MENU_ITEMS, PARCEL_CHARGE } from '../data/siteData';
import { inr } from '../lib/format';

export function MenuPage({
  activeCategory,
  searchQuery,
  onCategoryChange,
  onQueryChange,
}: {
  activeCategory: string;
  searchQuery: string;
  onCategoryChange: (cat: string) => void;
  onQueryChange: (q: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'book' | 'list'>('book');
  const q = searchQuery.trim().toLowerCase();
  const filtered = MENU_ITEMS.filter((item) => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const matchQ =
      !q ||
      item.name.toLowerCase().includes(q) ||
      (item.subtitle || '').toLowerCase().includes(q) ||
      String(item.num) === q;
    return matchCat && matchQ;
  });

  const featuredList = q
    ? []
    : activeCategory === 'all'
      ? MENU_ITEMS.filter((i) => i.featured && [48, 12, 40].includes(i.num))
      : filtered.filter((i) => i.featured);

  const groupCats =
    activeCategory === 'all'
      ? MENU_CATEGORIES.filter((c) => c.id !== 'all')
      : MENU_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <div className="page-view">
      <PageHero3D
        eyebrow="Seasonal Editorial Edition"
        titleTop="THE"
        titleBottom="MENU."
        lead="All 77 numbered classics from our house board plus the grand Mini Tiffin platter — roasted fresh on seasoned iron tawas every morning and evening."
        primaryPlate={{ src: '/images/mini-tiffin.jpg', alt: 'Mini Tiffin platter' }}
        secondaryPlate={{ src: '/images/ghee-kaju-podi.jpg', alt: 'Ghee Kaju Podi Dosa' }}
      >
        <VegMark />
      </PageHero3D>

      <div className="menu-toolbar">
        <div className="container menu-toolbar-inner">
          <div className="menu-tabs" role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === c.id}
                className={`menu-tab ${activeCategory === c.id ? 'is-active' : ''}`}
                onClick={() => onCategoryChange(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <label className="menu-search">
            <span className="sr-only">Search menu items</span>
            <input
              type="search"
              placeholder="Search Pongal, Dosa, Coffee..."
              value={searchQuery}
              onChange={(e) => onQueryChange(e.target.value)}
            />
          </label>
          <div className="menu-view-toggle" role="group" aria-label="Menu view mode">
            <button
              type="button"
              className={`menu-view-btn ${viewMode === 'book' ? 'is-active' : ''}`}
              onClick={() => setViewMode('book')}
            >
              Book View
            </button>
            <button
              type="button"
              className={`menu-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
          </div>
        </div>
      </div>

      <section className="section section--ivory" style={{ paddingTop: 'clamp(2.5rem,5vw,4rem)' }}>
        <div className="container">
          {viewMode === 'book' ? (
            <MenuBook3D
              activeCategory={activeCategory}
              searchQuery={searchQuery}
              onCategoryChange={onCategoryChange}
            />
          ) : !filtered.length ? (
            <div className="menu-stage-enter" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
              <p className="lead-copy">No dishes matched “{searchQuery}”.</p>
            </div>
          ) : (
            <div className="menu-stage-enter" key={`${activeCategory}-${q}`}>
              {featuredList.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  {featuredList.map((item, idx) => (
                    <article
                      key={item.num}
                      className={`spread ${idx % 2 === 1 ? 'spread--reverse' : ''}`}
                    >
                      <div className="spread-media">
                        <div className="editorial-photo-wrap tilt-3d-surface" data-tilt="6">
                          <img
                            src={item.image || '/images/hero-dosa.jpg'}
                            alt={item.name}
                            loading="lazy"
                          />
                        </div>
                      </div>
                      <div className="spread-copy">
                        <div className="spread-index">
                          No. {item.code_label || item.num} · Featured Plate
                        </div>
                        <span
                          className={`meta-pill ${
                            item.timing === 'morning' ? 'meta-pill--morning' : 'meta-pill--turmeric'
                          }`}
                        >
                          {item.badge || 'Signature'}
                        </span>
                        <h2 className="spread-title">{item.name}</h2>
                        <p className="lead-copy">{item.editorial_note || ''}</p>
                        <div className="spread-price-row">
                          <span className="spread-price tabular">{inr(item.price)}</span>
                          <span className="spread-note">
                            {item.timing === 'morning'
                              ? 'Morning Only'
                              : item.timing === 'evening'
                                ? 'Evening Only'
                                : 'Morning & Evening'}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {groupCats.map((cat) => {
                const groupItems = filtered.filter((i) => i.category === cat.id);
                if (!groupItems.length) return null;
                return (
                  <div className="menu-ledger-group" key={cat.id}>
                    <div className="menu-ledger-heading">
                      <h2>{cat.label}</h2>
                      <span className="eyebrow">
                        {groupItems.length} {groupItems.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    <div className="menu-ledger-grid">
                      {groupItems.map((item) => (
                        <div className="menu-row" key={item.num}>
                          <span className="menu-row-num tabular">
                            {item.code_label || String(item.num).padStart(2, '0')}
                          </span>
                          <div>
                            <div className="menu-row-name">{item.name}</div>
                            {(item.timing !== 'all' || item.subtitle || item.price_note) && (
                              <div className="menu-row-sub">
                                {item.timing === 'morning' && (
                                  <span
                                    className="meta-pill meta-pill--morning"
                                    style={{ padding: '0.18rem 0.55rem', fontSize: '0.62rem' }}
                                  >
                                    Morning Only
                                  </span>
                                )}
                                {item.timing === 'evening' && (
                                  <span
                                    className="meta-pill meta-pill--evening"
                                    style={{ padding: '0.18rem 0.55rem', fontSize: '0.62rem' }}
                                  >
                                    Evening Only
                                  </span>
                                )}
                                {item.subtitle && <span>{item.subtitle}</span>}
                                {item.price_note && (
                                  <span title={item.price_note} style={{ color: 'var(--terracotta)' }}>
                                    *Price pending confirmation
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="menu-row-price tabular">{inr(item.price)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="parcel-banner">
            <div>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 400 }}>
                Parcel Packaging Notice
              </strong>
              <div style={{ fontSize: '0.86rem', color: 'rgba(253,248,238,0.78)', marginTop: '0.2rem' }}>
                ₹{PARCEL_CHARGE}/- extra for each parcel · Pay full bill &amp; show your Digital
                Smart Wallet for 5% cashback (below ₹1,000) or 10% cashback (₹1,000 &amp; above).
              </div>
            </div>
            <Link to="/smart-card" className="btn btn--turmeric btn--sm">
              Get Smart Card
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
