import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

const BOOT_STEPS = [
  'PSU 12V · Energía estable',
  'POST · Verificando CPU y RAM DDR5',
  'NVMe · Cargando laboratorios 3D y 2D',
  'Sistema listo · Bienvenida',
];

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [exiting, setExiting] = useState(false);

  const triggerExit = () => {
    setExiting(true);
    window.setTimeout(onFinish, 420);
  };

  // Boot sequence timeline (~2.35s total)
  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIdx(1), 520);
    const t2 = window.setTimeout(() => setStepIdx(2), 1120);
    const t3 = window.setTimeout(() => setStepIdx(3), 1720);
    const t4 = window.setTimeout(() => triggerExit(), 2350);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  // Dynamic subtle circuit-trace + node pulse canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    interface Pulse {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      radius: number;
    }

    const palette = ['#4f8bff', '#df7e3e', '#a1a7b3'];
    const pulses: Pulse[] = Array.from({ length: 18 }, (_, i) => {
      const horiz = i % 2 === 0;
      const speed = (0.55 + (i % 4) * 0.25) * (i % 3 === 0 ? -1 : 1);
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: horiz ? speed : 0,
        vy: horiz ? 0 : speed,
        color: palette[i % palette.length],
        radius: 1.6 + (i % 2) * 0.8,
      };
    });

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle technical drafting grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Subtle orthogonal bus signals
      pulses.forEach((p) => {
        if (!reducedMotion) {
          p.x += p.vx * 1.9;
          p.y += p.vy * 1.9;
          if (p.x < -40) p.x = w + 40;
          if (p.x > w + 40) p.x = -40;
          if (p.y < -40) p.y = h + 40;
          if (p.y > h + 40) p.y = -40;
        }

        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 24, p.y - p.vy * 24);
        ctx.stroke();

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const progressPct = ((stepIdx + 1) / BOOT_STEPS.length) * 100;

  return (
    <div
      className={`splash-overlay ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-label="Iniciando PC-Arch Lab"
    >
      <canvas ref={canvasRef} className="splash-bg-canvas" aria-hidden="true" />

      <div className="splash-center">
        <div className="splash-logo-stage">
          <BrandLogo size={126} progressPercent={progressPct} showText={false} forceActive />
        </div>

        <div className="splash-wordmark">
          PC-Arch <span>Lab</span>
        </div>
        <div className="splash-tagline">
          Arquitectura de Computadoras · De 0% a 100%
        </div>

        <div className="splash-boot-box">
          <div className="splash-boot-bar">
            <div className="splash-boot-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="splash-boot-log mono">
            {BOOT_STEPS[stepIdx]}
          </div>
        </div>
      </div>

      <button type="button" className="splash-skip-btn" onClick={triggerExit}>
        Saltar intro
      </button>
    </div>
  );
}
