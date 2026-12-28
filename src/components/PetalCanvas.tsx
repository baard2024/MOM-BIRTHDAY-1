import { useEffect, useRef } from 'react';

export interface PetalBurstEvent {
  id: number;
  kind: 'soft' | 'warm' | 'celebration' | 'finale-rain';
  originX?: number; // 0..1 normalized viewport
  originY?: number; // 0..1 normalized viewport
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  swaySpeed: number;
  flipPhase: number;
  flipSpeed: number;
  alpha: number;
  fadeRate: number;
  color: string;
  shape: 'petal' | 'sparkle' | 'tulip-petal';
  gravity: number;
}

const AMBIENT_COLORS = ['#f4c6d1', '#f7d8df', '#f1b5c4', '#fdeee8', '#fae2dc'];
const CELEBRATION_COLORS = [
  '#df6f8a',
  '#f0a2b6',
  '#c84566',
  '#f7d27a',
  '#f9e8c8',
  '#e893b8',
  '#f4b5a6',
  '#fff7f2',
];
// Curated pink, warm white, and cream rose petal palette for the final rain
const FINALE_ROSE_COLORS = [
  '#f3b4c5',
  '#eab0c0',
  '#f8cfd9',
  '#e48ba3',
  '#fffaf6',
  '#fdf6ef',
  '#f7eadf',
  '#f9efe8',
];

function createAmbientPetal(w: number, h: number, startRandomY: boolean): PetalParticle {
  return {
    x: Math.random() * w,
    y: startRandomY ? Math.random() * h : -20 - Math.random() * 60,
    vx: (Math.random() - 0.5) * 0.35,
    vy: 0.42 + Math.random() * 0.58,
    size: 6 + Math.random() * 6.5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.018,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.012 + Math.random() * 0.014,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.012 + Math.random() * 0.01,
    alpha: 0.42 + Math.random() * 0.32,
    fadeRate: 0,
    color: AMBIENT_COLORS[Math.floor(Math.random() * AMBIENT_COLORS.length)],
    shape: 'petal',
    gravity: 0,
  };
}

function createFinaleRainPetal(w: number): PetalParticle {
  return {
    x: Math.random() * (w + 80) - 40,
    y: -18 - Math.random() * 90,
    vx: (Math.random() - 0.5) * 0.9,
    vy: 1.05 + Math.random() * 1.45,
    size: 6.5 + Math.random() * 9,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.036,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.018 + Math.random() * 0.022,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.02 + Math.random() * 0.024,
    alpha: 0.8 + Math.random() * 0.2,
    fadeRate: 0.0005,
    color: FINALE_ROSE_COLORS[Math.floor(Math.random() * FINALE_ROSE_COLORS.length)],
    shape: Math.random() < 0.72 ? 'petal' : 'tulip-petal',
    gravity: 0.004,
  };
}

export function PetalCanvas({
  burst,
  finaleRainActive = false,
}: {
  burst: PetalBurstEvent | null;
  finaleRainActive?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PetalParticle[]>([]);
  const ambientRef = useRef<PetalParticle[]>([]);
  const reducedMotionRef = useRef(false);
  const rainEndTimeRef = useRef<number>(0);
  const rainSpawnAccRef = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Activate or cleanly stop the timed gentle pink/white/cream rose-petal rain
  useEffect(() => {
    if (finaleRainActive && !reducedMotionRef.current) {
      // Rain continuously for ~8.5s, then fade out softly as remaining petals drift down
      rainEndTimeRef.current = performance.now() + 8500;
      rainSpawnAccRef.current = 0;

      const w = window.innerWidth;
      const isMobile = w < 640;
      const initialWave = isMobile ? 16 : 28;
      for (let i = 0; i < initialWave; i++) {
        particlesRef.current.push(createFinaleRainPetal(w));
      }
    } else if (!finaleRainActive) {
      rainEndTimeRef.current = 0;
    }
  }, [finaleRainActive]);

  useEffect(() => {
    if (!burst || reducedMotionRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w < 640;

    const ox = (burst.originX ?? 0.5) * w;
    const oy = (burst.originY ?? 0.58) * h;

    if (burst.kind === 'soft') {
      const count = isMobile ? 12 : 18;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const speed = 1.6 + Math.random() * 2.8;
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 44,
          y: oy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.06,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.04,
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 0.03,
          alpha: 0.9,
          fadeRate: 0.011,
          color: i % 3 === 0 ? '#f6d591' : AMBIENT_COLORS[i % AMBIENT_COLORS.length],
          shape: i % 3 === 0 ? 'sparkle' : 'petal',
          gravity: 0.045,
        });
      }
    } else if (burst.kind === 'warm') {
      const count = isMobile ? 20 : 30;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.92 + Math.random() * Math.PI * 0.84;
        const speed = 2.0 + Math.random() * 3.8;
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 60,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.0,
          size: 4.5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.075,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.05,
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 0.035,
          alpha: 0.95,
          fadeRate: 0.0085,
          color: i % 2 === 0 ? '#f5d48a' : '#f1a7b8',
          shape: i % 2 === 0 ? 'sparkle' : 'petal',
          gravity: 0.055,
        });
      }
    } else if (burst.kind === 'celebration') {
      const burstCount = isMobile ? 54 : 96;
      for (let i = 0; i < burstCount; i++) {
        const isSparkle = i % 5 === 0;
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 2.4 + Math.random() * (isMobile ? 6.0 : 8.0);
        particlesRef.current.push({
          x: ox + (Math.random() - 0.5) * 72,
          y: oy - Math.random() * 18,
          vx: Math.cos(angle) * speed * (0.7 + Math.random() * 0.5),
          vy: Math.sin(angle) * speed - (2.2 + Math.random() * 2.5),
          size: isSparkle ? 3 + Math.random() * 3.5 : 7 + Math.random() * 8.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.085,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.03 + Math.random() * 0.04,
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 0.03 + Math.random() * 0.03,
          alpha: 0.98,
          fadeRate: isSparkle ? 0.0055 : 0.0032 + Math.random() * 0.002,
          color: isSparkle
            ? '#fae0a2'
            : CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
          shape: isSparkle ? 'sparkle' : i % 3 === 0 ? 'tulip-petal' : 'petal',
          gravity: isSparkle ? 0.025 : 0.068 + Math.random() * 0.03,
        });
      }
    }

    const maxCap = isMobile ? 118 : 200;
    if (particlesRef.current.length > maxCap) {
      particlesRef.current = particlesRef.current.slice(-maxCap);
    }
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetAmbient = width < 640 ? 10 : 16;
      if (ambientRef.current.length === 0) {
        ambientRef.current = Array.from({ length: targetAmbient }, () =>
          createAmbientPetal(width, height, true)
        );
      } else if (ambientRef.current.length > targetAmbient) {
        ambientRef.current.length = targetAmbient;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const drawParticle = (p: PetalParticle) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.shape === 'sparkle') {
        const s = p.size;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.4);
        ctx.quadraticCurveTo(s * 0.2, -s * 0.2, s * 1.4, 0);
        ctx.quadraticCurveTo(s * 0.2, s * 0.2, 0, s * 1.4);
        ctx.quadraticCurveTo(-s * 0.2, s * 0.2, -s * 1.4, 0);
        ctx.quadraticCurveTo(-s * 0.2, -s * 0.2, 0, -s * 1.4);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'tulip-petal') {
        ctx.scale(0.55 + Math.abs(Math.cos(p.flipPhase)) * 0.45, 1);
        const s = p.size;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.85, -s * 0.5, s * 0.72, s * 0.65, 0, s * 0.9);
        ctx.bezierCurveTo(-s * 0.72, s * 0.65, -s * 0.85, -s * 0.5, 0, -s);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.scale(0.45 + Math.abs(Math.cos(p.flipPhase)) * 0.55, 1);
        const s = p.size;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.85);
        ctx.bezierCurveTo(s * 0.95, -s * 0.9, s * 1.05, s * 0.45, 0, s * 0.95);
        ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.9, 0, -s * 0.85);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 48);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotionRef.current) {
        const isMobile = width < 640;

        // Spawn steady graceful pink/white/cream rose petals during finale rain window
        if (rainEndTimeRef.current > now) {
          rainSpawnAccRef.current += dt;
          const spawnInterval = isMobile ? 165 : 105;
          const maxCap = isMobile ? 112 : 190;
          while (rainSpawnAccRef.current >= spawnInterval) {
            rainSpawnAccRef.current -= spawnInterval;
            if (particlesRef.current.length < maxCap) {
              particlesRef.current.push(createFinaleRainPetal(width));
            }
          }
        }

        // Gentle ambient floating petals
        for (let i = 0; i < ambientRef.current.length; i++) {
          const p = ambientRef.current[i];
          p.swayPhase += p.swaySpeed;
          p.flipPhase += p.flipSpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
          p.y += p.vy;
          p.rot += p.vRot;

          if (p.y > height + 26 || p.x < -40 || p.x > width + 40) {
            ambientRef.current[i] = createAmbientPetal(width, height, false);
          }
          drawParticle(p);
        }

        // Dynamic burst & finale rain petals
        const rainFadingOut = rainEndTimeRef.current > 0 && now >= rainEndTimeRef.current;
        const next: PetalParticle[] = [];
        for (let i = 0; i < particlesRef.current.length; i++) {
          const p = particlesRef.current[i];
          p.swayPhase += p.swaySpeed;
          p.flipPhase += p.flipSpeed;
          p.vy += p.gravity;
          p.vx *= 0.992;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.68;
          p.y += p.vy;
          p.rot += p.vRot;
          p.alpha -= rainFadingOut ? Math.max(p.fadeRate, 0.0042) : p.fadeRate;

          if (p.alpha > 0.02 && p.y < height + 65) {
            drawParticle(p);
            next.push(p);
          }
        }
        particlesRef.current = next;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
}
