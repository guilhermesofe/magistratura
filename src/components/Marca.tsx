/**
 * Marca Verlex: um livro se abrindo (Lex), com uma página virando, sobre um V de
 * inscrição romana, de haste grossa à esquerda e fina à direita, cujo vértice
 * (Vertex) é o ponto de convergência. A capa do livro forma um "v" que ecoa o de baixo.
 */
export function Simbolo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M15.6 10.4 C12.8 8.8 9.2 8.6 5 9.4 L5 6.4 C9.2 5.6 12.8 5.8 15.6 7.4 Z" fill="currentColor" />
      <path d="M16.4 10.4 C19.2 8.8 22.8 8.6 27 9.4 L27 6.4 C22.8 5.6 19.2 5.8 16.4 7.4 Z" fill="currentColor" />
      <path d="M16 11.5 C12.9 9.8 9.1 9.6 4.4 10.4 L4.4 9.7 C9.1 8.9 12.9 9.1 16 10.8 C19.1 9.1 22.9 8.9 27.6 9.7 L27.6 10.4 C22.9 9.6 19.1 9.8 16 11.5 Z" fill="currentColor" />
      <path d="M16.5 7.2 C18 4.9 20.9 3.6 25 3.7 L25.2 4.5 C21.5 4.6 18.8 5.8 17.1 7.7 Z" fill="currentColor" opacity={0.75} />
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
