/** Marca Prumo: o fio de prumo — um fio vertical com o peso de pedreiro na ponta. Mantém tudo no eixo. */
export function Simbolo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="9" y="3" width="14" height="2" rx="1" fill="currentColor" />
      <rect x="15.4" y="5" width="1.2" height="11" fill="currentColor" />
      <path d="M12 16 L20 16 L20 19 L16 29 L12 19 Z" fill="currentColor" />
      <rect x="12" y="18.2" width="8" height="0.9" fill="currentColor" opacity={0.35} />
    </svg>
  );
}

export function Logotipo() {
  return (
    <div className="flex items-center gap-3">
      <Simbolo size={38} className="shrink-0 text-brass" />
      <div className="leading-none">
        <div className="font-display text-[19px] font-medium uppercase tracking-[0.3em]">Prumo</div>
        <div className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.28em] text-brass">Estudo e vida</div>
      </div>
    </div>
  );
}
