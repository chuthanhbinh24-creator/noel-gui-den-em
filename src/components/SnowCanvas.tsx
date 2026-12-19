import { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  enabled: boolean;
}

interface Snowflake {
  nx: number; // normalized 0..1 across viewport width
  ny: number; // normalized 0..1 across viewport height
  radius: number;
  speedPxY: number;
  swayPx: number;
  swayFreq: number;
  phase: number;
  opacity: number;
}

function createSnowflakes(count: number): Snowflake[] {
  // Stratified horizontal distribution prevents clumping or empty sides
  return Array.from({ length: count }, (_, i) => ({
    nx: (i + Math.random()) / count,
    ny: Math.random(),
    radius: 1.8 + Math.random() * 3.0,
    speedPxY: 22 + Math.random() * 30,
    swayPx: 10 + Math.random() * 18,
    swayFreq: 0.55 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.55 + Math.random() * 0.4,
  }));
}

export function SnowCanvas({ enabled }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let animId = 0;
    let elapsed = 0;
    let flakes = createSnowflakes(68);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Adapt flake density gently for very small or very large viewports
      const targetCount = Math.min(90, Math.max(40, Math.round((width * height) / 17000)));
      if (Math.abs(targetCount - flakes.length) > 12) {
        flakes = createSnowflakes(targetCount);
      }
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener('resize', resize);

    const renderFlakes = () => {
      ctx.clearRect(0, 0, width, height);
      if (!enabled) return;

      for (const f of flakes) {
        const sway = prefersReduced ? 0 : Math.sin(elapsed * f.swayFreq + f.phase) * f.swayPx;
        // Wrap smoothly so flakes never clip or disappear unevenly near edges
        const drawX = (((f.nx * width + sway) % width) + width) % width;
        const drawY = f.ny * height;

        ctx.beginPath();
        ctx.arc(drawX, drawY, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }
    };

    if (!enabled || prefersReduced) {
      renderFlakes();
      return () => {
        ro.disconnect();
        window.removeEventListener('resize', resize);
      };
    }

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      for (const f of flakes) {
        f.ny += (f.speedPxY * dt) / height;
        if (f.ny > 1.02) {
          f.ny = -0.02;
          f.nx = Math.random();
        }
      }

      renderFlakes();
      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none block"
    />
  );
}
