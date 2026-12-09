import { WireframeShape, type ShapeLayer } from "../../../components/WireframeShape";

const HERO_LAYERS: ShapeLayer[] = [
  { kind: "icosahedron", scale: 0.78, speed: 0.25, color: "#e0b6ff" },
  { kind: "octahedron", scale: 0.4, speed: -0.45, color: "#9d4edd" },
];

export function PortafolioHero() {
  return (
    <header className="mb-24 flex items-center gap-8 scroll-reveal">
      <div className="flex-1 text-center md:text-left">
        <h1
          className="text-[48px] md:text-[64px] font-bold mb-4 leading-tight"
          style={{
            letterSpacing: "-0.02em",
            background: "linear-gradient(135deg, #e0b6ff 0%, #8433c4 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Nuestro Portafolio de Soluciones
        </h1>
        <p
          className="text-[20px] md:text-[28px] font-medium max-w-2xl"
          style={{ color: "#d0c2d5", opacity: 0.8 }}
        >
          Ingeniería de precisión aplicada a desafíos reales.
        </p>
      </div>
      <div
        className="hidden md:block relative shrink-0 w-[280px] h-[280px] lg:w-[340px] lg:h-[340px]"
        style={{
          background: "radial-gradient(circle, rgba(157,78,221,0.22) 0%, rgba(157,78,221,0) 65%)",
        }}
      >
        <WireframeShape layers={HERO_LAYERS} interactive className="w-full h-full" />
      </div>
    </header>
  );
}
