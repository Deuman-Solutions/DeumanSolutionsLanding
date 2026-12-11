import { WireframeShape, type ShapeKind, type ShapeLayer } from "../../../components/WireframeShape";

interface SectionDividerProps {
  title: string;
  shape?: ShapeKind;
}

const LAYERS_BY_SHAPE = {} as Record<ShapeKind, ShapeLayer[]>;
function layersFor(kind: ShapeKind): ShapeLayer[] {
  // Mismo arreglo en cada render para no reiniciar la animación.
  LAYERS_BY_SHAPE[kind] ??= [{ kind, scale: 0.85, speed: 0.5, color: "#e0b6ff" }];
  return LAYERS_BY_SHAPE[kind];
}

export function SectionDivider({ title, shape }: SectionDividerProps) {
  return (
    <div className="flex items-center gap-4 mb-12 relative z-10 py-4 scroll-reveal">
      {shape && <WireframeShape layers={layersFor(shape)} className="w-10 h-10 shrink-0" />}
      <h2 className="text-[28px] font-semibold shrink-0" style={{ color: "#e4e1e6" }}>
        {title}
      </h2>
      <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.1)" }} />
    </div>
  );
}
