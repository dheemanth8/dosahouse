import { useEffect } from 'react';
import type { RefObject } from 'react';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function isTouchDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

/** Observes [data-reveal] elements and binds desktop 3D tilt on [data-tilt] elements. */
export function useViewMotion(rootRef: RefObject<HTMLElement | null>, depKey: string) {
  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;

    const cleanups: Array<() => void> = [];
    const reduced = prefersReducedMotion();

    const revealEls = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (reduced || typeof IntersectionObserver === 'undefined') {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
      );
      revealEls.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    if (!reduced) {
      const tiltEls = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-tilt]'));
      const depthStages = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-depth-stage]'));

      // Unified pointer + touch tilt (works on BOTH desktop mice AND mobile fingers!)
      tiltEls.forEach((el) => {
        const strength = Number(el.getAttribute('data-tilt') || 6);
        const applyTilt = (clientX: number, clientY: number) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const px = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
          const py = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
          const rx = (0.5 - py) * strength;
          const ry = (px - 0.5) * strength;
          el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`;
          el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        };
        const resetTilt = () => {
          el.style.transform = '';
          el.style.setProperty('--mx', '50%');
          el.style.setProperty('--my', '50%');
        };

        const onPointerMove = (e: PointerEvent) => applyTilt(e.clientX, e.clientY);
        const onTouchMove = (e: TouchEvent) => {
          const t = e.touches[0];
          if (t) applyTilt(t.clientX, t.clientY);
        };

        el.addEventListener('pointermove', onPointerMove, { passive: true });
        el.addEventListener('pointerleave', resetTilt);
        el.addEventListener('pointerup', resetTilt);
        el.addEventListener('touchmove', onTouchMove, { passive: true });
        el.addEventListener('touchend', resetTilt);
        cleanups.push(() => {
          el.removeEventListener('pointermove', onPointerMove);
          el.removeEventListener('pointerleave', resetTilt);
          el.removeEventListener('pointerup', resetTilt);
          el.removeEventListener('touchmove', onTouchMove);
          el.removeEventListener('touchend', resetTilt);
        });
      });

      depthStages.forEach((stage) => {
        const applyStage = (clientX: number, clientY: number) => {
          const r = stage.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          const px = Math.max(-1, Math.min(1, ((clientX - r.left) / r.width - 0.5) * 2));
          const py = Math.max(-1, Math.min(1, ((clientY - r.top) / r.height - 0.5) * 2));
          stage.style.setProperty('--px', px.toFixed(3));
          stage.style.setProperty('--py', py.toFixed(3));
        };
        const resetStage = () => {
          stage.style.setProperty('--px', '0');
          stage.style.setProperty('--py', '0');
        };
        const onPointerMove = (e: PointerEvent) => applyStage(e.clientX, e.clientY);
        const onTouchMove = (e: TouchEvent) => {
          const t = e.touches[0];
          if (t) applyStage(t.clientX, t.clientY);
        };
        stage.addEventListener('pointermove', onPointerMove, { passive: true });
        stage.addEventListener('pointerleave', resetStage);
        stage.addEventListener('touchmove', onTouchMove, { passive: true });
        stage.addEventListener('touchend', resetStage);
        cleanups.push(() => {
          stage.removeEventListener('pointermove', onPointerMove);
          stage.removeEventListener('pointerleave', resetStage);
          stage.removeEventListener('touchmove', onTouchMove);
          stage.removeEventListener('touchend', resetStage);
        });
      });

      // Live mobile gyroscope tilt (Android Chrome works automatically with zero prompt)
      if (isTouchDevice() && typeof window.DeviceOrientationEvent !== 'undefined') {
        const onOrient = (e: DeviceOrientationEvent) => {
          if (e.gamma === null || e.beta === null) return;
          const nx = Math.max(-1, Math.min(1, e.gamma / 22));
          const ny = Math.max(-1, Math.min(1, (e.beta - 38) / 22));
          depthStages.forEach((stage) => {
            stage.style.setProperty('--px', nx.toFixed(3));
            stage.style.setProperty('--py', ny.toFixed(3));
          });
          tiltEls.forEach((el) => {
            const r = el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > window.innerHeight) return;
            const strength = Math.min(14, Number(el.getAttribute('data-tilt') || 8));
            el.style.transform = `perspective(1200px) rotateX(${(-ny * strength).toFixed(2)}deg) rotateY(${(nx * strength).toFixed(2)}deg)`;
            el.style.setProperty('--mx', `${(50 + nx * 35).toFixed(1)}%`);
            el.style.setProperty('--my', `${(50 + ny * 35).toFixed(1)}%`);
          });
        };
        window.addEventListener('deviceorientation', onOrient, { passive: true });
        cleanups.push(() => window.removeEventListener('deviceorientation', onOrient));
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [rootRef, depKey]);
}

export function animateNumber(
  el: HTMLElement | null,
  target: number,
  { prefix = '', decimals = 0, duration = 600 } = {},
) {
  if (!el) return;
  const end = Number(target || 0);
  if (prefersReducedMotion()) {
    el.textContent =
      prefix +
      end.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    return;
  }
  const start = Number(el.dataset.numCurrent ?? 0);
  el.dataset.numCurrent = String(end);
  const startTime = performance.now();

  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = start + (end - start) * eased;
    el.textContent =
      prefix +
      val.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    if (t < 1) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
}
