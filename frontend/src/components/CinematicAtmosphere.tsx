import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useMotion';

interface SteamPuff {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  amp: number;
  alpha: number;
  life: number;
  maxLife: number;
}

/**
 * Real-time atmospheric overlay layered over cinematic food/highway videos:
 * - "steam": organic curling hot steam wisps + warm golden ghee shimmer motes
 * - "sunbeams": gentle drifting sunrise light shafts & mist over NH-40 highway
 */
export function CinematicAtmosphere({
  variant = 'steam',
  className = '',
}: {
  variant?: 'steam' | 'sunbeams';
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
    let visible = true;
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth || 800;
      height = parent.clientHeight || 500;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const makePuff = (spreadY = false): SteamPuff => {
      const maxLife = 220 + Math.random() * 190;
      return {
        x: width * (0.28 + Math.random() * 0.44),
        y: spreadY ? height * (0.2 + Math.random() * 0.72) : height * (0.76 + Math.random() * 0.16),
        r: 42 + Math.random() * 68,
        vy: 0.35 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        amp: 12 + Math.random() * 22,
        alpha: 0.08 + Math.random() * 0.1,
        life: spreadY ? Math.random() * maxLife : 0,
        maxLife,
      };
    };

    resize();
    const puffs: SteamPuff[] =
      variant === 'steam' ? Array.from({ length: 16 }, () => makePuff(true)) : [];

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.02 },
          )
        : null;
    if (io) io.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });

    const renderSteam = () => {
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.life += 1;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.life * 0.02 + p.phase) * 0.28;
        p.r += 0.16;

        if (p.life >= p.maxLife || p.y < -p.r) {
          puffs[i] = makePuff(false);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const a = p.alpha * fade;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255, 248, 232, ${a.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(249, 224, 168, ${(a * 0.42).toFixed(3)})`);
        g.addColorStop(1, 'rgba(249, 224, 168, 0)');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    };

    const renderSunbeams = () => {
      const rays = [
        { x: 0.18, w: 0.18, speed: 0.004, phase: 0 },
        { x: 0.46, w: 0.22, speed: 0.003, phase: 2.1 },
        { x: 0.74, w: 0.16, speed: 0.005, phase: 4.0 },
      ];
      for (const ray of rays) {
        const sway = Math.sin(t * ray.speed + ray.phase);
        const startX = width * (ray.x + sway * 0.06);
        const beamW = width * ray.w;
        const alpha = 0.055 + (sway * 0.5 + 0.5) * 0.05;

        const g = ctx.createLinearGradient(startX, 0, startX + beamW * 0.85, height);
        g.addColorStop(0, `rgba(249, 201, 28, ${alpha.toFixed(3)})`);
        g.addColorStop(0.45, `rgba(255, 234, 168, ${(alpha * 0.45).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 234, 168, 0)');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(startX - beamW * 0.25, 0);
        ctx.lineTo(startX + beamW * 0.55, 0);
        ctx.lineTo(startX + beamW * 1.45, height);
        ctx.lineTo(startX + beamW * 0.15, height);
        ctx.closePath();
        ctx.fill();
      }
    };

    const loop = () => {
      rafId = window.requestAnimationFrame(loop);
      if (!visible || width === 0 || height === 0) return;
      t += 1;
      ctx.clearRect(0, 0, width, height);
      if (variant === 'steam') renderSteam();
      else renderSunbeams();
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (io) io.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`cinematic-atmosphere cinematic-atmosphere--${variant} ${className}`}
      aria-hidden="true"
    />
  );
}
