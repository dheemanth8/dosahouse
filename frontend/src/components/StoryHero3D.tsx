import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { SITE_SETTINGS } from '../data/siteData';
import { isTouchDevice, prefersReducedMotion } from '../hooks/useMotion';
import { VegMark } from './Brand';
import { FloatingIngredient } from './FloatingIngredients';
import type { IngredientKind } from './FloatingIngredients';

interface FloatingAsset {
  id: string;
  kind: IngredientKind;
  src: string;
  alt: string;
  left: string;
  top: string;
  width: string;
  baseRotate: number;
  depth: number;
  floatAmp: number;
  floatSpeed: number;
  floatPhase: number;
  fallSpeed: number;
  fallDriftX: number;
  fallSpin: number;
  blur?: number;
  opacity?: number;
  zIndex: number;
}

/**
 * Floating 3D Hero assets carefully positioned to FRAME the bold Anton headline
 * so every single letter stays 100% crisp, unobstructed, and readable.
 * On scroll, ALL exact same assets tumble & fall smoothly into Section 2!
 */
const FLOATING_ASSETS: FloatingAsset[] = [
  // Left-side authentic crispy dosa plate medallion
  {
    id: 'plate-dosa-l',
    kind: 'plate',
    src: '/images/hero-dosa.jpg',
    alt: 'Crispy golden ghee roast dosa',
    left: '14%',
    top: '56%',
    width: 'clamp(130px, 16vw, 235px)',
    baseRotate: -9,
    depth: 32,
    floatAmp: 12,
    floatSpeed: 0.9,
    floatPhase: 0.2,
    fallSpeed: 740,
    fallDriftX: 85,
    fallSpin: 32,
    zIndex: 5,
  },
  // Right-side ghee kaju podi plate medallion
  {
    id: 'plate-podi-r',
    kind: 'plate',
    src: '/images/ghee-kaju-podi.jpg',
    alt: 'Ghee kaju podi dosa',
    left: '86%',
    top: '54%',
    width: 'clamp(128px, 15.5vw, 228px)',
    baseRotate: 10,
    depth: 34,
    floatAmp: 14,
    floatSpeed: 1.05,
    floatPhase: 2.2,
    fallSpeed: 810,
    fallDriftX: -90,
    fallSpin: -38,
    zIndex: 5,
  },
  // Lower-left brass bowl ghee pongal medallion
  {
    id: 'plate-pongal-bl',
    kind: 'plate',
    src: '/images/ghee-pongal.jpg',
    alt: 'Pure ghee pongal in brass bowl',
    left: '26%',
    top: '83%',
    width: 'clamp(88px, 10vw, 145px)',
    baseRotate: -12,
    depth: 22,
    floatAmp: 10,
    floatSpeed: 0.85,
    floatPhase: 3.1,
    fallSpeed: 640,
    fallDriftX: -45,
    fallSpin: 48,
    zIndex: 4,
  },
  // Lower-right sambar idly vada medallion
  {
    id: 'plate-idly-br',
    kind: 'plate',
    src: '/images/sambar-idly-vada.jpg',
    alt: 'Steaming sambar idly vada',
    left: '74%',
    top: '82%',
    width: 'clamp(86px, 9.8vw, 140px)',
    baseRotate: 13,
    depth: 24,
    floatAmp: 11,
    floatSpeed: 0.94,
    floatPhase: 4.5,
    fallSpeed: 680,
    fallDriftX: 55,
    fallSpin: -44,
    zIndex: 4,
  },
  // Glossy red Guntur chillies framing top corners
  {
    id: 'chilli-tl',
    kind: 'chilli',
    src: '/images/float-chilli.png',
    alt: 'Glossy red Guntur chilli',
    left: '16%',
    top: '27%',
    width: 'clamp(88px, 10.5vw, 152px)',
    baseRotate: -32,
    depth: 44,
    floatAmp: 16,
    floatSpeed: 1.18,
    floatPhase: 1.1,
    fallSpeed: 920,
    fallDriftX: 115,
    fallSpin: 210,
    zIndex: 6,
  },
  {
    id: 'chilli-tr',
    kind: 'chilli',
    src: '/images/float-chilli.png',
    alt: 'Fresh glossy red chilli',
    left: '84%',
    top: '26%',
    width: 'clamp(96px, 11.2vw, 162px)',
    baseRotate: 26,
    depth: 48,
    floatAmp: 16,
    floatSpeed: 1.02,
    floatPhase: 2.3,
    fallSpeed: 980,
    fallDriftX: -120,
    fallSpin: -225,
    zIndex: 6,
  },
  // Fresh green curry leaves framing upper inner flanks
  {
    id: 'leaf-tl',
    kind: 'leaf',
    src: '/images/float-curry-leaf.png',
    alt: 'Fresh South Indian curry leaf sprig',
    left: '31%',
    top: '20%',
    width: 'clamp(66px, 7.6vw, 112px)',
    baseRotate: -18,
    depth: 22,
    floatAmp: 13,
    floatSpeed: 0.96,
    floatPhase: 0.7,
    fallSpeed: 760,
    fallDriftX: 95,
    fallSpin: 165,
    zIndex: 3,
  },
  {
    id: 'leaf-mr',
    kind: 'leaf',
    src: '/images/float-curry-leaf.png',
    alt: 'Curry leaf garnish',
    left: '93%',
    top: '72%',
    width: 'clamp(62px, 7vw, 108px)',
    baseRotate: 42,
    depth: 36,
    floatAmp: 13,
    floatSpeed: 1.24,
    floatPhase: 4.3,
    fallSpeed: 840,
    fallDriftX: -72,
    fallSpin: 190,
    zIndex: 6,
  },
  // Golden ghee-roasted whole cashews
  {
    id: 'cashew-tr',
    kind: 'cashew',
    src: '/images/float-cashew.png',
    alt: 'Ghee-roasted golden cashew',
    left: '68%',
    top: '19%',
    width: 'clamp(48px, 5.4vw, 80px)',
    baseRotate: -22,
    depth: 28,
    floatAmp: 14,
    floatSpeed: 1.32,
    floatPhase: 1.8,
    fallSpeed: 930,
    fallDriftX: -52,
    fallSpin: 270,
    zIndex: 4,
  },
  {
    id: 'cashew-ml',
    kind: 'cashew',
    src: '/images/float-cashew.png',
    alt: 'Golden roasted cashew',
    left: '7%',
    top: '76%',
    width: 'clamp(46px, 5vw, 76px)',
    baseRotate: -48,
    depth: 30,
    floatAmp: 12,
    floatSpeed: 1.35,
    floatPhase: 3.9,
    fallSpeed: 860,
    fallDriftX: 98,
    fallSpin: 255,
    zIndex: 5,
  },
];

export function StoryHero3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const spiceCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = prefersReducedMotion();
    const touch = isTouchDevice();

    let pointerX = 0;
    let pointerY = 0;
    let curPx = 0;
    let curPy = 0;
    let scrollP = 0;
    let curScrollP = 0;
    let rafId = 0;
    const startTime = performance.now();

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

    const onPointerMove = (e: PointerEvent) => {
      if (touch || reduced) return;
      pointerX = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      pointerY = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
    };

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const range = Math.max(1, section.offsetHeight * 1.1);
      scrollP = clamp(-rect.top / range, 0, 1.35);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const tick = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      curPx += (pointerX - curPx) * 0.075;
      curPy += (pointerY - curPy) * 0.075;
      curScrollP += (scrollP - curScrollP) * 0.1;

      const gravity = curScrollP * curScrollP * 0.68 + curScrollP * 0.32;

      if (titleRef.current) {
        const titleFade = clamp(1 - curScrollP * 1.3, 0, 1);
        const titleY = -curScrollP * 90;
        const titleScale = 1 - Math.min(0.08, curScrollP * 0.07);
        titleRef.current.style.transform = `translate3d(${(curPx * -8).toFixed(2)}px, ${titleY.toFixed(2)}px, 0) scale(${titleScale.toFixed(4)})`;
        titleRef.current.style.opacity = titleFade.toFixed(3);
      }

      FLOATING_ASSETS.forEach((asset, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;
        const floatY = reduced ? 0 : Math.sin(elapsed * asset.floatSpeed + asset.floatPhase) * asset.floatAmp;
        const floatX = reduced ? 0 : Math.cos(elapsed * asset.floatSpeed * 0.7 + asset.floatPhase) * (asset.floatAmp * 0.5);
        const floatRot = reduced ? 0 : Math.sin(elapsed * asset.floatSpeed * 0.6 + asset.floatPhase) * 4;

        const tx = curPx * asset.depth + floatX + gravity * asset.fallDriftX;
        const ty = curPy * (asset.depth * 0.6) + floatY + gravity * asset.fallSpeed;
        const rotZ = asset.baseRotate + floatRot + gravity * asset.fallSpin;
        const rotX = curPy * -8 + gravity * 28;
        const rotY = curPx * 10 + gravity * (idx % 2 === 0 ? 32 : -32);
        const fadeOut = clamp(1 - Math.max(0, curScrollP - 0.55) * 1.6, 0, 1);

        el.style.opacity = String((asset.opacity ?? 1) * fadeOut);
        el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      });

      if (!reduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = spiceCanvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const colors = ['#D0260F', '#E85D2A', '#D4AF37', '#F9C91C', '#8C1D18'];

    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      width = p.clientWidth || window.innerWidth;
      height = p.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const specks = Array.from({ length: 56 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.7,
      vy: -(Math.random() * 0.28 + 0.08),
      vx: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.4 + 0.14,
    }));

    window.addEventListener('resize', resize, { passive: true });
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of specks) {
        s.y += s.vy;
        s.x += s.vx;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      className="story-hero"
      ref={sectionRef}
      aria-label="Raja's Dosa House — Feel The Crisp"
    >
      <canvas ref={spiceCanvasRef} className="story-hero__spice" aria-hidden="true" />

      <div className="story-hero__meta">
        <VegMark label="100% Pure Vegetarian" />
        <span className="eyebrow">Est. {SITE_SETTINGS.established_year} · Allagadda, NH-40</span>
      </div>

      {/* Crystal-clear bold Anton display heading cleanly framed by floating outer assets */}
      <div className="story-hero__type" ref={titleRef}>
        <div className="story-hero__kicker">Fresh Ghee · Cast-Iron Roasted · Daily</div>
        <h1 className="story-hero__headline">
          FEEL THE
          <span>CRISP</span>
        </h1>
      </div>

      <div className="story-hero__cta-wrap">
        <p className="story-hero__sub">
          Pure vegetarian South Indian tiffins crafted fresh every morning and evening along the
          NH-40 Tirumala highway.
        </p>
        <div className="story-hero__actions">
          <Link to="/menu" className="btn btn--maroon btn--sm">
            Explore Menu
          </Link>
          <Link to="/smart-card" className="btn btn--turmeric btn--sm">
            Smart Card · 5–10%
          </Link>
        </div>
      </div>

      {/* Exact same floating elements tumble & fall continuously into Section 2 on scroll */}
      <div className="story-hero__float-layer" aria-hidden="true">
        {FLOATING_ASSETS.map((asset, i) => (
          <div
            key={asset.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="story-hero__asset"
            style={{
              left: asset.left,
              top: asset.top,
              width: asset.width,
              zIndex: asset.zIndex,
              opacity: asset.opacity ?? 1,
              filter: asset.blur ? `blur(${asset.blur}px)` : undefined,
            }}
          >
            <FloatingIngredient id={asset.id} kind={asset.kind} src={asset.src} alt={asset.alt} />
          </div>
        ))}
      </div>

      <div className="story-hero__scroll-cue" aria-hidden="true">
        <span>Scroll to tumble</span>
        <span className="story-hero__scroll-line" />
      </div>
    </section>
  );
}
