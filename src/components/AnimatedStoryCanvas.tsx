import { useEffect, useRef } from 'react';
import type { VideoClip } from '../data/christmasClips';

interface AnimatedStoryCanvasProps {
  clip: VideoClip;
  currentTime: number;
  isPlaying: boolean;
}

interface SceneParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  kind: 'snow' | 'bokeh';
}

function createSceneParticles(): SceneParticle[] {
  const snow: SceneParticle[] = Array.from({ length: 46 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2.8,
    speed: 0.035 + Math.random() * 0.065,
    drift: 0.01 + Math.random() * 0.018,
    phase: Math.random() * Math.PI * 2,
    kind: 'snow',
  }));
  const bokeh: SceneParticle[] = Array.from({ length: 10 }, () => ({
    x: Math.random(),
    y: 0.15 + Math.random() * 0.72,
    r: 18 + Math.random() * 26,
    speed: 0.008 + Math.random() * 0.012,
    drift: 0.015 + Math.random() * 0.02,
    phase: Math.random() * Math.PI * 2,
    kind: 'bokeh',
  }));
  return [...bokeh, ...snow];
}

export function AnimatedStoryCanvas({
  clip,
  currentTime,
  isPlaying,
}: AnimatedStoryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SceneParticle[]>(createSceneParticles());
  const timeRef = useRef(currentTime);
  const playingRef = useRef(isPlaying);
  const clipRef = useRef(clip);

  timeRef.current = currentTime;
  playingRef.current = isPlaying;
  clipRef.current = clip;

  useEffect(() => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = clip.poster;
    img.onload = () => {
      imageRef.current = img;
    };
    imageRef.current = img.complete ? img : null;
  }, [clip.poster]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;

      const activeClip = clipRef.current;
      const progress = activeClip.duration > 0 ? Math.min(1, timeRef.current / activeClip.duration) : 0;
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const motion = activeClip.cameraMotion ?? {
        startScale: 1.04,
        endScale: 1.12,
        startX: -0.02,
        endX: 0.02,
        startY: 0,
        endY: 0,
      };

      // Background fallback gradient if image is still loading
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#4f2b38');
      bgGrad.addColorStop(1, '#6b3b4c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const img = imageRef.current;
      if (img && img.naturalWidth > 0) {
        const scale = prefersReduced
          ? 1.02
          : motion.startScale + (motion.endScale - motion.startScale) * eased;
        const panX = prefersReduced ? 0 : (motion.startX + (motion.endX - motion.startX) * eased) * w;
        const panY = prefersReduced ? 0 : (motion.startY + (motion.endY - motion.startY) * eased) * h;

        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = w / h;
        let drawW = w * scale;
        let drawH = h * scale;
        if (imgRatio > canvasRatio) {
          drawH = h * scale;
          drawW = drawH * imgRatio;
        } else {
          drawW = w * scale;
          drawH = drawW / imgRatio;
        }
        const dx = (w - drawW) / 2 + panX;
        const dy = (h - drawH) / 2 + panY;
        ctx.drawImage(img, dx, dy, drawW, drawH);
      }

      // Soft warm festive vignette glow
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.12, w * 0.5, h * 0.5, w * 0.72);
      const pulse = prefersReduced ? 0.85 : 0.72 + Math.sin(timeRef.current * 1.4) * 0.18;
      glow.addColorStop(0, 'rgba(255, 224, 150, 0)');
      glow.addColorStop(0.75, 'rgba(20, 32, 30, 0.08)');
      glow.addColorStop(1, 'rgba(18, 28, 26, 0.34)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Animated bokeh orbs & soft snowfall inside the frame
      const t = timeRef.current;
      for (const p of particlesRef.current) {
        if (p.kind === 'bokeh') {
          const bx = ((p.x + Math.sin(t * 0.35 + p.phase) * p.drift) % 1) * w;
          const by = ((p.y - (prefersReduced ? 0 : t * p.speed)) % 1 + 1) % 1 * h;
          const radius = p.r * (w / 900);
          const alpha = (0.09 + 0.08 * Math.sin(t * 1.8 + p.phase)) * pulse;
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, radius);
          g.addColorStop(0, `rgba(255, 232, 168, ${alpha})`);
          g.addColorStop(1, 'rgba(255, 232, 168, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const sx = ((p.x + Math.sin(t * 0.9 + p.phase) * p.drift + 1) % 1) * w;
          const sy = ((p.y + (prefersReduced ? 0 : t * p.speed)) % 1) * h;
          const sr = p.r * (w / 900);
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.1, sr), 0, Math.PI * 2);
          ctx.fillStyle = activeClip.snowTint ?? 'rgba(255, 252, 245, 0.9)';
          ctx.fill();
        }
      }

      // Delicate bottom scrim so subtle overlay text stays readable if hovered
      const bottomScrim = ctx.createLinearGradient(0, h * 0.72, 0, h);
      bottomScrim.addColorStop(0, 'rgba(18, 28, 26, 0)');
      bottomScrim.addColorStop(1, 'rgba(18, 28, 26, 0.42)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      animId = window.requestAnimationFrame(drawFrame);
    };

    animId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label={clip.title}
    />
  );
}
