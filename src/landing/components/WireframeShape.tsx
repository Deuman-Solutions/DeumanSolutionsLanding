import { useEffect, useRef } from "react";

/**
 * Poliedros 3D en wireframe dibujados en un <canvas> 2D, sin librerías.
 * Pensado para gastar poco: ~30 fps, se pausa fuera de pantalla o con la
 * pestaña oculta, y con "reducir movimiento" dibuja un solo cuadro estático.
 */

type Vec3 = [number, number, number];
export type ShapeKind = "icosahedron" | "octahedron" | "cube" | "tetrahedron";

export interface ShapeLayer {
  kind: ShapeKind;
  /** Tamaño relativo al canvas (1 = ocupa todo el radio). */
  scale?: number;
  /** Velocidad de giro; negativa gira en sentido contrario. */
  speed?: number;
  color?: string;
}

interface WireframeShapeProps {
  layers: ShapeLayer[];
  /** Inclina la figura siguiendo el puntero. */
  interactive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const PHI = (1 + Math.sqrt(5)) / 2;

const RAW_VERTICES: Record<ShapeKind, Vec3[]> = {
  icosahedron: [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ],
  octahedron: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
  cube: [
    [-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1],
    [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1],
  ],
  tetrahedron: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
};

interface Geometry {
  verts: Vec3[];
  edges: [number, number][];
}

const geometryCache = new Map<ShapeKind, Geometry>();

/** Normaliza a radio 1 y une los vértices más cercanos (aristas de un sólido regular). */
function getGeometry(kind: ShapeKind): Geometry {
  const cached = geometryCache.get(kind);
  if (cached) return cached;

  const verts = RAW_VERTICES[kind].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len] as Vec3;
  });

  const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let min = Infinity;
  for (let i = 0; i < verts.length; i++)
    for (let j = i + 1; j < verts.length; j++) min = Math.min(min, dist(verts[i], verts[j]));

  const edges: [number, number][] = [];
  for (let i = 0; i < verts.length; i++)
    for (let j = i + 1; j < verts.length; j++)
      if (dist(verts[i], verts[j]) < min * 1.01) edges.push([i, j]);

  const geometry = { verts, edges };
  geometryCache.set(kind, geometry);
  return geometry;
}

const FRAME_MS = 1000 / 30;
const CAMERA_DISTANCE = 3.2;

export function WireframeShape({ layers, interactive = false, className, style }: WireframeShapeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const geometries = layers.map((l) => getGeometry(l.kind));

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let onScreen = false;
    // Inclinación por puntero (objetivo y valor suavizado).
    let targetTiltX = 0;
    let targetTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) / 2;
      const t = elapsed / 1000;

      layers.forEach((layer, li) => {
        const { verts, edges } = geometries[li];
        const speed = layer.speed ?? 0.3;
        const r = radius * (layer.scale ?? 0.8);
        const ay = t * speed + tiltX;
        const ax = t * speed * 0.6 + 0.4 + tiltY;
        const sinY = Math.sin(ay), cosY = Math.cos(ay);
        const sinX = Math.sin(ax), cosX = Math.cos(ax);

        // Rotación Y luego X, y proyección en perspectiva.
        const projected = verts.map(([x, y, z]) => {
          const x1 = x * cosY + z * sinY;
          const z1 = -x * sinY + z * cosY;
          const y2 = y * cosX - z1 * sinX;
          const z2 = y * sinX + z1 * cosX;
          const p = CAMERA_DISTANCE / (CAMERA_DISTANCE - z2);
          return { x: cx + x1 * r * p, y: cy + y2 * r * p, z: z2 };
        });

        ctx.strokeStyle = layer.color ?? "#e0b6ff";
        ctx.fillStyle = layer.color ?? "#e0b6ff";
        ctx.lineWidth = 1;

        // Las aristas del fondo se ven más tenues: da sensación de profundidad.
        for (const [a, b] of edges) {
          const pa = projected[a];
          const pb = projected[b];
          ctx.globalAlpha = 0.15 + 0.6 * ((pa.z + pb.z) / 2 + 1) / 2;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
        for (const p of projected) {
          ctx.globalAlpha = 0.3 + 0.7 * (p.z + 1) / 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 + (p.z + 1), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const delta = now - lastFrame;
      if (delta < FRAME_MS) return;
      lastFrame = now;
      elapsed += Math.min(delta, 100);
      tiltX += (targetTiltX - tiltX) * 0.08;
      tiltY += (targetTiltY - tiltY) * 0.08;
      draw();
    };

    const start = () => {
      if (rafId || reducedMotion || !onScreen || document.hidden) return;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const onPointer = (e: PointerEvent) => {
      targetTiltX = (e.clientX / window.innerWidth - 0.5) * 0.8;
      targetTiltY = (e.clientY / window.innerHeight - 0.5) * 0.8;
    };
    if (interactive && !reducedMotion) window.addEventListener("pointermove", onPointer, { passive: true });

    resize();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [layers, interactive]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} style={style} />;
}
