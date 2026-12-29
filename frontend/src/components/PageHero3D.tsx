import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { isTouchDevice, prefersReducedMotion } from '../hooks/useMotion';
import { FloatingIngredient } from './FloatingIngredients';
import type { IngredientKind } from './FloatingIngredients';

interface EdgeAsset {
  id: string;
  kind: IngredientKind;
  src: string;
  alt: string;
  left: string;
  top: string;
  width: string;
  baseRotate: number;
  depth: number;
  fallSpeed: number;
  fallSpin: number;
  phase: number;
}

export function PageHero3D({
  eyebrow,
  titleTop,
  titleBottom,
  lead,
  primaryPlate,
  secondaryPlate,
  children,
  dark = false,
}: {
  eyebrow: string;
  titleTop: string;
  titleBottom: string;
  lead: string;
  primaryPlate?: { src: string; alt: string };
  secondaryPlate?: { src: string; alt: string };
  children?: ReactNode;
  dark?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  // All floating elements sit strictly along the outer flanks so text is 100% readable!
  const assets: EdgeAsset[] = [
    ...(primaryPlate
      ? [
          {
            id: `p-main-${titleTop}`,
            kind: 'plate' as const,
            src: primaryPlate.src,
            alt: primaryPlate.alt,
            left: '90%',
            top: '56%',
            width: 'clamp(112px, 13vw, 188px)',
            baseRotate: 10,
            depth: 28,
            fallSpeed: 280,
            fallSpin: 26,
            phase: 0.4,
          },
        ]
      : []),
    ...(secondaryPlate
      ? [
          {
            id: `p-sec-${titleTop}`,
            kind: 'plate' as const,
            src: secondaryPlate.src,
            alt: secondaryPlate.alt,
            left: '9%',
            top: '68%',
            width: 'clamp(88px, 10vw, 140px)',
            baseRotate: -12,
            depth: 22,
            fallSpeed: 240,
            fallSpin: -30,
            phase: 2.1,
          },
        ]
      : []),
    {
      id: `ch-${titleTop}`,
      kind: 'chilli',
      src: '/images/float-chilli.png',
      alt: 'Glossy red chilli',
      left: '92%',
      top: '26%',
      width: 'clamp(74px, 8.5vw, 122px)',
      baseRotate: 22,
      depth: 38,
      fallSpeed: 340,
      fallSpin: -110,
      phase: 1.3,
    },
    {
      id: `lf-${titleTop}`,
      kind: 'leaf',
      src: '/images/float-curry-leaf.png',
      alt: 'Fresh curry leaf sprig',
      left: '7%',
      top: '30%',
      width: 'clamp(64px, 7.2vw, 108px)',
      baseRotate: -24,
      depth: 24,
      fallSpeed: 300,
      fallSpin: 95,
      phase: 3.1,
    },
    {
      id: `cs-${titleTop}`,
      kind: 'cashew',
      src: '/images/float-cashew.png',
      alt: 'Roasted golden cashew',
      left: '80%',
      top: '76%',
      width: 'clamp(44px, 5vw, 72px)',
      baseRotate: -34,
      depth: 32,
      fallSpeed: 360,
      fallSpin: 145,
      phase: 4.0,
    },
  ];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const touch = isTouchDevice();

    let px = 0;
    let py = 0;
    let curPx = 0;
    let curPy = 0;
    let sp = 0;
    let curSp = 0;
    let rafId = 0;
    const start = performance.now();

    const onMove = (e: PointerEvent) => {
      if (touch) return;
      px = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      py = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
    };

    const onScroll = () => {
      const r = section.getBoundingClientRect();
      sp = Math.max(0, Math.min(1.2, -r.top / Math.max(1, section.offsetHeight)));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const tick = (now: number) => {
      const t = (now - start) * 0.001;
      curPx += (px - curPx) * 0.075;
      curPy += (py - curPy) * 0.075;
      curSp += (sp - curSp) * 0.1;

      assets.forEach((a, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const fy = Math.sin(t * 0.95 + a.phase) * 10;
        const fr = Math.sin(t * 0.6 + a.phase) * 4;
        el.style.transform = `translate(-50%, -50%) translate3d(${(curPx * a.depth).toFixed(1)}px, ${(curPy * a.depth * 0.5 + fy + curSp * a.fallSpeed).toFixed(1)}px, 0) rotate(${(a.baseRotate + fr + curSp * a.fallSpin).toFixed(1)}deg)`;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [assets.length]);

  return (
    <section
      ref={sectionRef}
      className={`page-hero-3d ${dark ? 'is-dark' : ''}`}
    >
      <div className="container page-hero-3d__inner">
        <div className={`eyebrow ${dark ? 'eyebrow--turmeric' : ''}`}>{eyebrow}</div>
        <h1 className="page-hero-3d__title">
          {titleTop} <span>{titleBottom}</span>
        </h1>
        <p className="page-hero-3d__lead">{lead}</p>
        {children && <div className="page-hero-3d__extra">{children}</div>}
      </div>

      <div className="page-hero-3d__float" aria-hidden="true">
        {assets.map((a, i) => (
          <div
            key={a.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="page-hero-3d__asset"
            style={{ left: a.left, top: a.top, width: a.width }}
          >
            <FloatingIngredient id={a.id} kind={a.kind} src={a.src} alt={a.alt} />
          </div>
        ))}
      </div>
    </section>
  );
}
