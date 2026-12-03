/** Marca Prumo: o fio de prumo dentro de um círculo. Mantém tudo no eixo. */
export function Simbolo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="15.5" y="4" width="1" height="13" fill="currentColor" />
      <path d="M12.5 17 L19.5 17 L16 26 Z" fill="currentColor" />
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
