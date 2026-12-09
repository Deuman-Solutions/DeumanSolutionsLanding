import { useEffect } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  /** Índice del grupo (color + opacidad) con el que se dibuja. */
  group: number;
}

// Colores y opacidades agrupados: cada grupo se dibuja con un solo fill()
// en vez de un fill() por partícula.
const COLORS = ["#ffffff", "#9d4edd"];
const OPACITIES = [0.15, 0.25, 0.35, 0.45];
const GROUPS = COLORS.flatMap((color) => OPACITIES.map((alpha) => ({ color, alpha })));

const MAX_PARTICLES = 800;
/** Una partícula cada ~2600 px²: 800 en 1920×1080, ~130 en un celular. */
const AREA_PER_PARTICLE = 2600;
const FRAME_MS = 1000 / 30;

export function useParticles(canvasId: string) {
  useEffect(() => {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let rafId = 0;
    let lastFrame = 0;

    function createParticle(): Particle {
      const purple = Math.random() > 0.7 ? 1 : 0;
      const opacity = Math.floor(Math.random() * OPACITIES.length);
      return {
        x: Math.random() * canvas!.width,
        y: Math.random() * canvas!.height,
        size: Math.random() * 1.4 + 0.2,
        speedX: (Math.random() - 0.5) * 0.6,
        speedY: (Math.random() - 0.5) * 0.6,
        group: purple * OPACITIES.length + opacity,
      };
    }

    function resizeCanvas() {
      canvas!.width = window.innerWidth;
      canvas!.height = window.innerHeight;
      const count = Math.min(MAX_PARTICLES, Math.round((canvas!.width * canvas!.height) / AREA_PER_PARTICLE));
      particles = Array.from({ length: count }, createParticle);
      draw();
    }

    function draw() {
      const { width, height } = canvas!;
      ctx!.clearRect(0, 0, width, height);
      for (let g = 0; g < GROUPS.length; g++) {
        ctx!.fillStyle = GROUPS[g].color;
        ctx!.globalAlpha = GROUPS[g].alpha;
        ctx!.beginPath();
        for (const p of particles) {
          if (p.group === g) ctx!.rect(p.x, p.y, p.size, p.size);
        }
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function step() {
      const { width, height } = canvas!;
      for (const p of particles) {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x > width) p.x = 0;
        else if (p.x < 0) p.x = width;
        if (p.y > height) p.y = 0;
        else if (p.y < 0) p.y = height;
      }
    }

    function loop(now: number) {
      rafId = requestAnimationFrame(loop);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      step();
      draw();
    }

    function start() {
      if (rafId || reducedMotion || document.hidden) return;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    const onVisibility = () => (document.hidden ? stop() : start());

    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", onVisibility);
    resizeCanvas();
    start();

    return () => {
      stop();
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canvasId]);
}
