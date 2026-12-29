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

    if (!reduced && !isTouchDevice()) {
      const tiltEls = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-tilt]'));
      tiltEls.forEach((el) => {
        const strength = Number(el.getAttribute('data-tilt') || 6);
        const onMove = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const rx = (0.5 - py) * strength;
          const ry = (px - 0.5) * strength;
          el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`;
          el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        };
        const onLeave = () => {
          el.style.transform = '';
          el.style.setProperty('--mx', '50%');
          el.style.setProperty('--my', '50%');
        };
        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          el.removeEventListener('mousemove', onMove);
          el.removeEventListener('mouseleave', onLeave);
        });
      });

      const depthStages = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-depth-stage]'));
      depthStages.forEach((stage) => {
        const onMove = (e: MouseEvent) => {
          const r = stage.getBoundingClientRect();
          const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
          const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
          stage.style.setProperty('--px', px.toFixed(3));
          stage.style.setProperty('--py', py.toFixed(3));
        };
        const onLeave = () => {
          stage.style.setProperty('--px', '0');
          stage.style.setProperty('--py', '0');
        };
        stage.addEventListener('mousemove', onMove);
        stage.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          stage.removeEventListener('mousemove', onMove);
          stage.removeEventListener('mouseleave', onLeave);
        });
      });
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
