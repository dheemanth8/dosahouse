import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useMotion';

interface Particle {
  x: number;
  y: number;
  z: number;
  size: number;
  speedZ: number;
  driftX: number;
  driftY: number;
  alpha: number;
  hue: 'turmeric' | 'brass' | 'ivory';
}

const COLORS = {
  turmeric: '249, 201, 28',
  brass: '212, 175, 55',
  ivory: '253, 248, 238',
} as const;

/**
 * Lightweight zero-dependency 3D perspective-projected ambient particle field.
 * Adds floating brass & turmeric depth behind dark hero and Smart Card bands.
 */
export function Ambient3DField({
  density = 46,
  className = '',
}: {
  density?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fov = 420;
    let pointerX = 0;
    let pointerY = 0;
    let curX = 0;
    let curY = 0;
    let visible = true;

    const hues: Particle['hue'][] = ['turmeric', 'brass', 'ivory'];
    const makeParticle = (randomZ = true): Particle => ({
      x: (Math.random() - 0.5) * 1400,
      y: (Math.random() - 0.5) * 900,
      z: randomZ ? Math.random() * 900 + 80 : 980,
      size: Math.random() * 2.4 + 0.9,
      speedZ: Math.random() * 0.45 + 0.18,
      driftX: (Math.random() - 0.5) * 0.18,
      driftY: -(Math.random() * 0.22 + 0.06),
      alpha: Math.random() * 0.5 + 0.2,
      hue: hues[Math.floor(Math.random() * hues.length)],
    });

    const particles: Particle[] = Array.from({ length: density }, () => makeParticle(true));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || 400;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
            },
            { threshold: 0.01 },
          )
        : null;
    if (io) io.observe(canvas);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (!visible || width === 0 || height === 0) return;

      curX += (pointerX - curX) * 0.04;
      curY += (pointerY - curY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= p.speedZ;
        p.x += p.driftX;
        p.y += p.driftY;

        if (p.z < 50 || p.y < -520) {
          particles[i] = makeParticle(false);
          continue;
        }

        // Camera parallax shift based on pointer position
        const px = p.x - curX * 90;
        const py = p.y - curY * 55;
        const scale = fov / (fov + p.z);
        const sx = cx + px * scale;
        const sy = cy + py * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const r = Math.max(0.5, p.size * scale * 1.45);
        const depthFade = Math.min(1, (980 - p.z) / 260) * Math.min(1, p.z / 160);
        const a = p.alpha * depthFade;

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COLORS[p.hue]}, ${a.toFixed(3)})`;
        ctx.fill();

        // Soft glow halo on closest particles
        if (r > 1.8) {
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${COLORS[p.hue]}, ${(a * 0.16).toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      if (io) io.disconnect();
    };
  }, [density]);

  return <canvas ref={canvasRef} className={`ambient-3d-canvas ${className}`} aria-hidden="true" />;
}
