import { forwardRef } from "react";
/** Camada do destaque (quem desenha é pintarDestaque, em ../contorno). A máscara abre um furo por contorno. */
export const Destaque = forwardRef<SVGSVGElement, { id: string }>(({ id }, ref) => (
  <svg ref={ref} data-destaque className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200" style={{ opacity: 0 }}>
    <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff" /><path fill="#000" /></mask>
    <rect width="100%" height="100%" fill="rgba(0,0,0,0.5)" mask={`url(#${id})`} /><path data-linha="" fill="none" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
));
