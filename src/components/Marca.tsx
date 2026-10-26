/**
 * Marca Verlex: o frontão (Lex) sobre um V de inscrição romana, com haste
 * grossa à esquerda e fina à direita, cujo vértice (Vertex) é o ponto de convergência.
 */
export function Simbolo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 3.2 L27 8 H5 Z" fill="currentColor" />
      <rect x="5" y="9.4" width="22" height="1.1" fill="currentColor" />
      <path d="M8.6 13 L13.2 13 L16.6 22.6 L22 13 L23.6 13 L16.3 27.6 L15.7 27.6 Z" fill="currentColor" />
      <rect x="7.6" y="12.6" width="6.6" height="0.9" fill="currentColor" />
      <rect x="20.8" y="12.6" width="4" height="0.9" fill="currentColor" />
    </svg>
  );
}

export function Logotipo() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-md bg-selo text-selo-ink">
        <Simbolo size={26} />
      </span>
      <div className="leading-none">
        <div className="font-display text-[19px] font-medium uppercase tracking-[0.3em]">Verlex</div>
        <div className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.32em] text-brass">Magistratura</div>
      </div>
    </div>
  );
}
