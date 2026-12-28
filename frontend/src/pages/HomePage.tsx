import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLink, GableCrest, OrganicFlower, VegMark } from '../components/Brand';
import { SmartCardVisual } from '../components/SmartCardVisual';
import { MENU_CHAPTERS, SIGNATURE_TRIO, SITE_SETTINGS, getRatingMeta } from '../data/siteData';
import { prefersReducedMotion } from '../hooks/useMotion';

export function HomePage({
  totalMembersCount,
  onSelectCategory,
}: {
  totalMembersCount: number;
  onSelectCategory: (cat: string) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const archTrackRef = useRef<HTMLElement>(null);
  const archFrameRef = useRef<HTMLDivElement>(null);
  const archImgRef = useRef<HTMLImageElement>(null);
  const archCopyRef = useRef<HTMLDivElement>(null);
  const trioTrackRef = useRef<HTMLElement>(null);
  const chTrackRef = useRef<HTMLDivElement>(null);
  const chRailRef = useRef<HTMLDivElement>(null);
  const chFillRef = useRef<HTMLDivElement>(null);
  const trioFillRef = useRef<HTMLDivElement>(null);

  const [trioIdx, setTrioIdx] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [displayDishIdx, setDisplayDishIdx] = useState(0);
  const currentIdxRef = useRef(0);

  const rating = getRatingMeta(SITE_SETTINGS);
  const displayDish = SIGNATURE_TRIO[displayDishIdx];

  const switchDish = (nextIdx: number) => {
    if (nextIdx === currentIdxRef.current) return;
    currentIdxRef.current = nextIdx;
    setTrioIdx(nextIdx);
    setSwapping(true);
    window.setTimeout(() => {
      setDisplayDishIdx(nextIdx);
      setSwapping(false);
    }, 150);
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const rootEl = rootRef.current;
    if (!rootEl) return;

    const parallaxEls = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-parallax]'));
    let rafId = 0;

    // Continuous damped interpolation state (lerp) for silky, zero-jank motion
    let archCur = 0;
    let trioCur = 0;
    let chCur = 0;
    const parallaxCur = parallaxEls.map(() => 0);

    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const computeTargets = () => {
      const vh = Math.max(window.innerHeight, 600);
      const vw = window.innerWidth;

      let archTarget = 0;
      const archTrack = archTrackRef.current;
      if (archTrack) {
        const rect = archTrack.getBoundingClientRect();
        const scrollable = Math.max(1, archTrack.offsetHeight - vh);
        archTarget = clamp01(-rect.top / scrollable);
      }

      let trioTarget = 0;
      const trioTrack = trioTrackRef.current;
      if (trioTrack && vw > 767) {
        const rect = trioTrack.getBoundingClientRect();
        const scrollable = Math.max(1, trioTrack.offsetHeight - vh);
        trioTarget = clamp01(-rect.top / scrollable);
      }

      let chTarget = 0;
      const chTrack = chTrackRef.current;
      if (chTrack && vw > 767) {
        const rect = chTrack.getBoundingClientRect();
        const scrollable = Math.max(1, chTrack.offsetHeight - vh);
        chTarget = clamp01(-rect.top / scrollable);
      }

      const parallaxTargets = parallaxEls.map((el) => {
        const rect = el.getBoundingClientRect();
        const centerDist = (rect.top + rect.height / 2 - vh / 2) / vh;
        const amt = Number(el.getAttribute('data-parallax') || 28);
        return centerDist * amt;
      });

      return { vw, archTarget, trioTarget, chTarget, parallaxTargets };
    };

    const applyFrame = () => {
      const { vw, archTarget, trioTarget, chTarget, parallaxTargets } = computeTargets();
      const smooth = 0.11;

      archCur = lerp(archCur, archTarget, smooth);
      trioCur = lerp(trioCur, trioTarget, smooth);
      chCur = lerp(chCur, chTarget, smooth);

      // 1. GPU-composited Gable-Arch reveal (clip-path, zero layout reflow!)
      const archFrame = archFrameRef.current;
      const archTrack = archTrackRef.current;
      if (archTrack && archFrame && vw > 767) {
        const eased = 1 - Math.pow(1 - archCur, 2.2);
        const topPct = 18 * (1 - eased);
        const sidePct = Math.max(0, Math.min(24, ((vw - Math.min(vw * 0.64, 780)) / (2 * vw)) * 100)) * (1 - eased);
        const radiusPx = 320 * (1 - eased);

        archFrame.style.clipPath = `inset(${topPct.toFixed(2)}% ${sidePct.toFixed(2)}% 0% ${sidePct.toFixed(2)}% round ${radiusPx.toFixed(1)}px ${radiusPx.toFixed(1)}px 0 0)`;

        if (archImgRef.current) {
          archImgRef.current.style.transform = `scale(${(1.14 - eased * 0.14).toFixed(4)})`;
        }
        if (archCopyRef.current) {
          archCopyRef.current.style.transform = `translate3d(0, ${(-eased * 28).toFixed(2)}px, 0)`;
        }
      } else if (archFrame) {
        archFrame.style.clipPath = '';
        if (archImgRef.current) archImgRef.current.style.transform = '';
        if (archCopyRef.current) archCopyRef.current.style.transform = '';
      }

      // 2. Smooth Signature Trio progress & switching
      if (vw > 767) {
        if (trioFillRef.current) {
          trioFillRef.current.style.transform = `scaleX(${trioCur.toFixed(4)})`;
        }
        const idx = Math.min(SIGNATURE_TRIO.length - 1, Math.floor(trioTarget * SIGNATURE_TRIO.length));
        if (idx !== currentIdxRef.current) switchDish(idx);
      }

      // 3. Smooth horizontal glide across Menu Chapters rail
      const chRail = chRailRef.current;
      if (chRail && vw > 767) {
        const maxShift = Math.max(0, chRail.scrollWidth - vw + vw * 0.08);
        chRail.style.transform = `translate3d(${(-chCur * maxShift).toFixed(2)}px, 0, 0)`;
        if (chFillRef.current) {
          chFillRef.current.style.transform = `scaleX(${chCur.toFixed(4)})`;
        }
      } else if (chRail) {
        chRail.style.transform = '';
      }

      // 4. Smooth vertical parallax on NH-40 highway photograph
      let moving =
        Math.abs(archTarget - archCur) > 0.0005 ||
        Math.abs(trioTarget - trioCur) > 0.0005 ||
        Math.abs(chTarget - chCur) > 0.0005;

      parallaxEls.forEach((el, i) => {
        parallaxCur[i] = lerp(parallaxCur[i], parallaxTargets[i], 0.1);
        el.style.transform = `translate3d(0, ${parallaxCur[i].toFixed(2)}px, 0) scale(1.08)`;
        if (Math.abs(parallaxTargets[i] - parallaxCur[i]) > 0.05) moving = true;
      });

      if (moving) {
        rafId = window.requestAnimationFrame(applyFrame);
      } else {
        rafId = 0;
      }
    };

    const kick = () => {
      if (!rafId) rafId = window.requestAnimationFrame(applyFrame);
    };

    // Snap initial values cleanly on mount so there's no swoop from 0
    const init = computeTargets();
    archCur = init.archTarget;
    trioCur = init.trioTarget;
    chCur = init.chTarget;
    init.parallaxTargets.forEach((v, i) => {
      parallaxCur[i] = v;
    });
    applyFrame();

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
    };
  }, []);

  const handleTrioTab = (i: number) => {
    const track = trioTrackRef.current;
    if (track && window.innerWidth > 767 && !prefersReducedMotion()) {
      const vh = Math.max(window.innerHeight, 600);
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, track.offsetHeight - vh);
      const targetProgress = (i + 0.35) / SIGNATURE_TRIO.length;
      window.scrollTo({ top: trackTop + scrollable * targetProgress, behavior: 'smooth' });
    } else {
      switchDish(i);
    }
  };

  return (
    <div className="page-view" ref={rootRef}>
      {/* ==================== 1. PINNED GABLE-ARCH HERO ==================== */}
      <section className="arch-hero-track" ref={archTrackRef} aria-label="Raja's Dosa House Hero">
        <div className="arch-hero-sticky">
          <div className="arch-hero-meta-tl">
            <VegMark label="100% Pure Vegetarian" />
          </div>
          <div className="arch-hero-meta-tr">
            <span className="eyebrow">Est. {SITE_SETTINGS.established_year} · Allagadda</span>
          </div>

          <div className="arch-hero-frame" ref={archFrameRef}>
            <img
              ref={archImgRef}
              src="/images/hero-dosa.jpg"
              alt="Crisp golden South Indian ghee roast dosa plated with house chutneys and steaming sambar"
            />
            <div className="arch-hero-scrim" aria-hidden="true" />
          </div>

          <div className="arch-hero-copy" ref={archCopyRef}>
            <div className="arch-hero-kicker">NH-40 · Morning &amp; Evening Tiffins</div>
            <h1 className="arch-hero-title">
              Morning Ghee.
              <br />
              <em>Cast-Iron</em> Craft.
            </h1>
            <p className="arch-hero-sub">
              Pure vegetarian South Indian tiffins served fresh every morning and evening — from ghee
              pongal to crisp hot dosas.
            </p>
            <div className="arch-hero-actions">
              <Link to="/menu" className="btn btn--turmeric btn--sm">
                Explore Menu
              </Link>
              <Link
                to="/smart-card"
                className="btn btn--outline-light btn--sm"
                style={{ background: 'rgba(42,13,13,0.45)', backdropFilter: 'blur(4px)' }}
              >
                Smart Card · Up to 10%
              </Link>
            </div>
          </div>

          <div className="arch-scroll-hint" aria-hidden="true">
            <span>Scroll</span>
            <span className="arch-scroll-bar" />
          </div>
        </div>
      </section>

      {/* ==================== 2. HOUSE MANIFESTO ==================== */}
      <section className="rdh-manifesto">
        <GableCrest className="rdh-manifesto-crest" stroke="#D4AF37" />
        <div className="container">
          <div className="rdh-manifesto-grid">
            <div data-reveal="">
              <div className="eyebrow">01 · The House Standard</div>
              <h2 className="rdh-manifesto-title">
                Fresh Tiffins,
                <br />
                <em>Served With Warmth.</em>
              </h2>
              <p className="lead-copy" style={{ maxWidth: '44ch', marginTop: '1.4rem' }}>
                Every morning and evening at Raja’s Dosa House in Allagadda, we prepare pure
                vegetarian South Indian tiffins from naturally fermented batter, pure desi ghee,
                house-roasted podi, and fresh chutneys.
              </p>

              <div className="pull-stat-row">
                <div className="pull-stat">
                  <strong>78</strong>
                  <span>Crafted Plates &amp; Brews</span>
                </div>
                <div className="pull-stat">
                  <strong>5–10%</strong>
                  <span>Smart Card Privilege</span>
                </div>
                <div className="pull-stat">
                  <strong>{rating.value}★</strong>
                  <span>{rating.source}</span>
                </div>
              </div>

              <div style={{ marginTop: '2rem' }}>
                <ArrowLink to="/about" label="Read the full story" />
              </div>
            </div>

            <div className="rdh-overlap-stack" data-reveal="clip" data-delay="1">
              <div className="rdh-overlap-primary">
                <img
                  src="/images/ghee-kaju-podi.jpg"
                  alt="Ghee Kaju Podi Dosa roasted crisp with spiced terracotta podi and whole cashews"
                  loading="lazy"
                />
              </div>
              <div className="rdh-overlap-secondary">
                <img
                  src="/images/ghee-pongal.jpg"
                  alt="Pure Ghee Pongal with cashews in brass bowl"
                  loading="lazy"
                />
              </div>
              <div className="rdh-edition-stamp">
                <strong>EST. 2023</strong>
                <span>Allagadda · Pure Veg</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 3. SCROLL-DRIVEN "ON THE HOT TAWA" TRIO ==================== */}
      <section className="rdh-trio-track" ref={trioTrackRef} aria-label="Three plates that define the morning">
        <div className="rdh-trio-sticky">
          <div className="container">
            <div className="rdh-trio-header">
              <div>
                <div className="eyebrow">02 · On The Hot Tawa</div>
                <h2 className="display-lg" style={{ marginTop: '0.65rem' }}>
                  Three plates that define <em>the morning.</em>
                </h2>
              </div>
              <div className="rdh-trio-tabs" role="tablist" aria-label="Signature dishes">
                {SIGNATURE_TRIO.map((d, i) => (
                  <button
                    key={d.idx}
                    type="button"
                    role="tab"
                    aria-selected={trioIdx === i}
                    className={`rdh-trio-tab ${trioIdx === i ? 'is-active' : ''}`}
                    onClick={() => handleTrioTab(i)}
                  >
                    <span className="tabular">{d.idx}</span> {d.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="rdh-trio-stage">
              <div className="rdh-trio-arch-photo">
                {SIGNATURE_TRIO.map((d, i) => (
                  <img
                    key={d.idx}
                    className={`rdh-trio-img-layer ${trioIdx === i ? 'is-active' : ''}`}
                    src={d.image}
                    alt={d.name}
                  />
                ))}
              </div>

              <div className={`rdh-trio-copy ${swapping ? 'is-swapping' : ''}`}>
                <div className="eyebrow" style={{ color: 'var(--terracotta)' }}>
                  {displayDish.tag}
                </div>
                <h3 className="rdh-trio-name">{displayDish.name}</h3>
                <div className="rdh-trio-meta">
                  <strong className="tabular">{displayDish.price}</strong>
                  <span>{displayDish.timing}</span>
                </div>
                <p className="lead-copy" style={{ maxWidth: '44ch' }}>
                  {displayDish.desc}
                </p>
                <div style={{ marginTop: '2rem' }}>
                  <ArrowLink to="/menu" label="Explore full 78-item menu" />
                </div>
                <div className="rdh-trio-progress" aria-hidden="true">
                  <span className="tabular">
                    {SIGNATURE_TRIO[trioIdx].idx} / 0{SIGNATURE_TRIO.length}
                  </span>
                  <div className="rdh-trio-progress-bar">
                    <div className="rdh-trio-progress-fill" ref={trioFillRef} />
                  </div>
                  <span className="rdh-trio-scroll-label">Scroll to switch</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 4. FULL-BLEED NH-40 TIRUMALA HIGHWAY BAND ==================== */}
      <section className="rdh-highway-band">
        <img
          src="/images/tirumala-highway.jpg"
          alt="Early morning sunrise along the NH-40 highway towards Tirumala"
          className="rdh-highway-bg"
          data-parallax="34"
          loading="lazy"
        />
        <div className="rdh-highway-shade" aria-hidden="true" />
        <div className="container rdh-highway-inner">
          <div className="rdh-highway-panel" data-reveal="">
            <div className="eyebrow eyebrow--turmeric">03 · Stop #01 on NH-40</div>
            <h2 className="display-md" style={{ color: 'var(--ivory)', margin: '0.75rem 0 1rem' }}>
              Hyderabad to Tirupati.
              <br />
              <em>Pause before sunrise.</em>
            </h2>
            <p
              style={{
                color: 'rgba(253,248,238,0.8)',
                fontSize: '0.96rem',
                lineHeight: 1.68,
                margin: '0 0 1.5rem',
              }}
            >
              Located cleanly along the Kurnool–Kadapa highway in Allagadda — offering hygienic
              pure-vegetarian morning tiffins, limited fresh batches, and both indoor and breezy
              outdoor family seating.
            </p>
            <div className="rdh-highway-facts">
              <span>Indoor &amp; Outdoor Seating</span>
              <span>Morning 6:30–11:30</span>
              <span>Evening 4:30–9:30</span>
              <span>Parcel +₹{SITE_SETTINGS.parcel_charge}</span>
            </div>
            <div
              style={{
                marginTop: '1.75rem',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1.5rem',
                alignItems: 'center',
              }}
            >
              <a
                href={SITE_SETTINGS.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rdh-link-arrow rdh-link-arrow--dark"
              >
                <span className="rdh-link-text">Open in Google Maps</span>
                <span className="rdh-link-glyph" aria-hidden="true">↗</span>
              </a>
              <ArrowLink to="/contact" label="Hours & address" onDark />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. PINNED HORIZONTAL MENU CHAPTERS ==================== */}
      <section aria-label="Menu chapters">
        <div className="chapters-intro">
          <div
            className="container"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="eyebrow eyebrow--turmeric">04 · Seventy-Eight Plates</div>
              <h2 className="display-lg" style={{ color: 'var(--ivory)', marginTop: '0.65rem' }}>
                Browse by <em>chapter.</em>
              </h2>
            </div>
            <p style={{ color: 'rgba(253,248,238,0.72)', maxWidth: '38ch', margin: 0, fontSize: '0.94rem' }}>
              Scroll down to glide sideways across every corner of our board — from dawn Pongal to
              late-evening parota and filter coffee.
            </p>
          </div>
        </div>

        <div className="chapters-pin-track" ref={chTrackRef}>
          <div className="chapters-sticky">
            <div className="chapters-rail" ref={chRailRef}>
              {MENU_CHAPTERS.map((ch) => (
                <article className="chapter-card" key={ch.num}>
                  <div className="chapter-photo">
                    <img src={ch.image} alt={ch.title} loading="lazy" />
                  </div>
                  <div className="chapter-body">
                    <div className="chapter-meta">
                      <span className="tabular" style={{ color: 'var(--turmeric)', fontWeight: 700 }}>
                        {ch.num}
                      </span>
                      <span>{ch.timing}</span>
                    </div>
                    <h3>{ch.title}</h3>
                    <div className="chapter-range tabular">{ch.range}</div>
                    <p>{ch.desc}</p>
                    <ArrowLink
                      to="/menu"
                      label="Open in menu"
                      onDark
                      onClick={() => onSelectCategory(ch.cat)}
                    />
                  </div>
                </article>
              ))}
            </div>

            <div className="chapters-progress">
              <span>01 · Pongal</span>
              <div className="chapters-progress-bar">
                <div className="chapters-progress-fill" ref={chFillRef} />
              </div>
              <span>07 · Cool Drinks</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 6. SMART CARD MEMBERSHIP CLUB ==================== */}
      <section className="rdh-club-band">
        <OrganicFlower className="rdh-club-watermark" stroke="#D4AF37" />
        <div className="container rdh-club-grid">
          <div data-reveal="">
            <div className="eyebrow eyebrow--turmeric">05 · Digital Smart Card</div>
            <h2 className="display-lg" style={{ color: 'var(--ivory)', margin: '0.75rem 0 1.2rem' }}>
              One card.
              <br />
              <em>Up to 10% off every bill.</em>
            </h2>
            <p className="lead-copy" style={{ color: 'rgba(253,248,238,0.78)', maxWidth: '44ch' }}>
              Register in 15 seconds for your personal RDH-XXXX digital Smart Card, or enter your
              10-digit mobile number anytime to view your card and total visits. Below ₹1,000 gets{' '}
              <strong style={{ color: 'var(--turmeric)' }}>5% OFF</strong>; above ₹1,000 gets{' '}
              <strong style={{ color: 'var(--turmeric)' }}>10% OFF</strong>.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '1.5rem',
                marginTop: '2rem',
              }}
            >
              <Link to="/smart-card" className="btn btn--turmeric btn--lg">
                Claim Free Smart Card
              </Link>
              <span
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--brass)',
                }}
                className="tabular"
              >
                {totalMembersCount} Active Members
              </span>
            </div>
          </div>

          <div data-reveal="" data-delay="1">
            <SmartCardVisual member={null} />
          </div>
        </div>
      </section>

      {/* ==================== 7. RATINGS & FINAL INVITATION ==================== */}
      <section className="rdh-closing-band">
        <div className="container rdh-closing-grid" data-reveal="">
          <div className="rdh-rating-card">
            <div className="eyebrow">{rating.source}</div>
            <div className="rdh-rating-num tabular">
              {rating.value}
              <span>/5</span>
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{rating.count}</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
              {rating.verified ? 'Verified Google Business rating.' : 'Public Justdial listing figure shown.'}
            </div>
          </div>

          <div>
            <div className="eyebrow" style={{ marginBottom: '0.75rem' }}>
              Visit Us Today
            </div>
            <h2 className="display-lg" style={{ marginBottom: '1.15rem' }}>
              Your next breakfast table <em>is waiting.</em>
            </h2>
            <p className="lead-copy" style={{ maxWidth: '46ch', marginBottom: '2rem' }}>
              {SITE_SETTINGS.hours_morning} &nbsp;·&nbsp; {SITE_SETTINGS.hours_evening}
              <br />
              <a
                href={SITE_SETTINGS.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'underline', color: 'var(--obsidian)' }}
              >
                {SITE_SETTINGS.address}
              </a>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/menu" className="btn btn--maroon btn--lg">
                Explore Full Menu
              </Link>
              <a
                href={SITE_SETTINGS.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--turmeric btn--lg"
              >
                Get Directions ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
