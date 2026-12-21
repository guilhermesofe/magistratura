import { forwardRef } from "react";
/** Camada do destaque (quem desenha é pintarDestaque, em ../contorno). */
export const Destaque = forwardRef<SVGSVGElement>((_, ref) => (
  <svg ref={ref} data-destaque className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200" style={{ opacity: 0 }}>
    <path fill="rgba(0,0,0,0.5)" fillRule="evenodd" /><path fill="none" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
));
