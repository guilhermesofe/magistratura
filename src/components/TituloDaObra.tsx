// Título que o usuário escreve para a obra: campo na obra aberta e cartela (3D) ao lado dela na galeria.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/** Campo do título na obra aberta: salva sozinho enquanto se escreve (e ao sair do campo ou fechar a obra). */
export function CampoTitulo({ titulo, onTitulo }: { titulo: string; onTitulo: (t: string) => void }) {
  const [v, setV] = useState(titulo);
  const ult = useRef({ v: titulo, salvo: titulo, cb: onTitulo }); ult.current.cb = onTitulo;
  const salvar = useRef(() => { const u = ult.current; if (u.v !== u.salvo) { u.salvo = u.v; u.cb(u.v); } }).current;
  const t = useRef(0);
  useEffect(() => () => { window.clearTimeout(t.current); salvar(); }, [salvar]);
  return (
    <input value={v} maxLength={140} placeholder="Escreva o título da obra…" aria-label="Título da obra" spellCheck={false}
      onChange={(e) => { setV(e.target.value); ult.current.v = e.target.value; window.clearTimeout(t.current); t.current = window.setTimeout(salvar, 400); }}
      onBlur={salvar} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur(); }}
      className="absolute bottom-5 left-1/2 z-20 w-[min(560px,80%)] -translate-x-1/2 rounded-md border border-white/20 bg-[rgba(246,241,230,0.92)] px-4 py-2 text-center font-display text-[19px] text-[#2b2520] shadow-lg outline-none placeholder:italic placeholder:text-[#8d8378] focus:border-[#b8975e]" />
  );
}

/** Quebra o título em linhas de até max (na medida que a função mede devolve). */
export function linhasDoTitulo(texto: string, max: number, mede: (t: string) => number): string[] {
  const out: string[] = []; let l = "";
  for (const p of texto.trim().split(/\s+/).filter(Boolean)) { const n = l ? `${l} ${p}` : p; if (l && mede(n) > max) { out.push(l); l = p; } else l = n; }
  if (l) out.push(l); return out;
}

const LETRA = 0.1, PX = 700; // altura da letra (m) e pontos por metro
/** Cartela de museu do tamanho do texto: marfim, letra escura. De frente para +z, centro na origem. Null se o título está vazio. */
export function cartelaDoTitulo(texto: string): { malha: THREE.Mesh; alt: number } | null {
  if (!texto.trim()) return null;
  const c = document.createElement("canvas"), x = c.getContext("2d")!, fonte = `500 ${LETRA * PX}px "Newsreader Variable", Georgia, serif`;
  x.font = fonte;
  const ls = linhasDoTitulo(texto, 1.8 * PX, (t) => x.measureText(t).width), passo = LETRA * 1.25 * PX, m = 0.045 * PX;
  c.width = Math.ceil(Math.max(...ls.map((l) => x.measureText(l).width)) + 2 * m); c.height = Math.ceil(ls.length * passo + 1.3 * m);
  x.fillStyle = "#f6f1e6"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#14100c"; x.font = fonte; x.textAlign = "center"; x.textBaseline = "middle";
  ls.forEach((l, i) => x.fillText(l, c.width / 2, 0.65 * m + passo * (i + 0.5)));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const lado = new THREE.MeshStandardMaterial({ color: 0xb8975e, roughness: 0.4, metalness: 0.6 }), frente = new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.12, roughness: 0.8 });
  const larg = c.width / PX, alt = c.height / PX;
  return { malha: new THREE.Mesh(new THREE.BoxGeometry(larg, alt, 0.012), [lado, lado, lado, lado, frente, lado]), alt };
}
export function descartarCartela(m: THREE.Mesh) { m.removeFromParent(); m.geometry.dispose(); for (const mt of m.material as THREE.MeshStandardMaterial[]) { mt.map?.dispose(); mt.dispose(); } }
