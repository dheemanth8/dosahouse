import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from './useMotion';

/**
 * Provides butter-smooth inertia scrolling on desktop mouse wheels while keeping
 * 100% native touch momentum on mobile phones and pausing automatically during modals/intro.
 */
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.0,
      syncTouch: false,
      autoRaf: true,
    });

    lenisRef.current = lenis;

    const syncLock = () => {
      if (document.body.classList.contains('no-scroll')) lenis.stop();
      else lenis.start();
    };
    syncLock();

    const observer = new MutationObserver(syncLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return lenisRef;
}
