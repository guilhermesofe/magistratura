// Título que o usuário escreve para a obra: campo na obra aberta e cartela (3D) ao lado dela na galeria.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ouro } from "../ouro";

/** Campo do título na obra aberta: salva sozinho enquanto se escreve (e ao sair do campo ou fechar a obra). */
export function CampoTitulo({ titulo, onTitulo }: { titulo: string; onTitulo: (t: string) => void }) {
  const [v, setV] = useState(titulo);
  const ult = useRef({ v: titulo, salvo: titulo, cb: onTitulo }); ult.current.cb = onTitulo;
  const salvar = useRef(() => { const u = ult.current; if (u.v !== u.salvo) { u.salvo = u.v; u.cb(u.v); } }).current;
  const t = useRef(0), campo = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const c = campo.current; if (c) { c.style.height = "0px"; c.style.height = `${c.scrollHeight + 2}px`; } }, [v]); // cresce para mostrar o título inteiro
  useEffect(() => () => { window.clearTimeout(t.current); salvar(); }, [salvar]);
  return (
    <textarea ref={campo} rows={1} value={v} maxLength={140} placeholder="Escreva o título da obra…" aria-label="Título da obra" spellCheck={false}
      onChange={(e) => { setV(e.target.value); ult.current.v = e.target.value; window.clearTimeout(t.current); t.current = window.setTimeout(salvar, 400); }}
      onBlur={salvar} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") e.currentTarget.blur(); }}
      className="absolute bottom-5 left-1/2 z-20 w-[min(560px,80%)] -translate-x-1/2 resize-none overflow-hidden leading-snug rounded-md border border-white/20 bg-[rgba(246,241,230,0.92)] px-4 py-2 text-center font-display text-[19px] text-[#2b2520] shadow-lg outline-none placeholder:italic placeholder:text-[#8d8378] focus:border-[#b8975e]" />
  );
}

/** Quebra o título em linhas de até max (na medida que a função mede devolve). */
export function linhasDoTitulo(texto: string, max: number, mede: (t: string) => number): string[] {
  const out: string[] = [];
  for (const linha of texto.trim().split("\n")) { // o Enter do usuário vale: cada parágrafo começa na sua linha
    let l = "";
    for (const p of linha.split(/\s+/).filter(Boolean)) { const n = l ? `${l} ${p}` : p; if (l && mede(n) > max) { out.push(l); l = p; } else l = n; }
    if (l) out.push(l);
  }
  return out;
}

const LETRA = 0.1, LETRA_MIN = 0.045, PX = 700; // altura da letra (m), a menor aceita e pontos por metro
const altCartela = (linhas: number, letra: number) => linhas * letra * 1.25 + 0.0585;
/** Maior letra com que o título cabe em larg × alt (metros). mede: largura do texto com letra de 1 m. */
export function letraQueCabe(texto: string, larg: number, alt: number, mede: (t: string) => number, maior = LETRA) {
  let letra = maior;
  for (; letra > LETRA_MIN; letra -= 0.005) { const ls = linhasDoTitulo(texto, larg / letra, mede); if (altCartela(ls.length, letra) <= alt && ls.every((l) => mede(l) * letra <= larg + 1e-6)) break; }
  return Math.max(LETRA_MIN, letra);
}
/** Cartela de museu do tamanho do texto: marfim, letra escura. De frente para +z, centro na origem. Null se o título está vazio. */
export function cartelaDoTitulo(texto: string, larg = 1.8, alt = Infinity, maior = LETRA): { malha: THREE.Mesh; alt: number; larg: number } | null {
  if (!texto.trim()) return null;
  const c = document.createElement("canvas"), x = c.getContext("2d")!, util = larg - 0.09, f = (l: number) => `500 ${l * PX}px "Newsreader Variable", Georgia, serif`;
  x.font = f(1); const letra = letraQueCabe(texto, util, alt, (t) => x.measureText(t).width / PX, maior), fonte = f(letra);
  x.font = fonte;
  const ls = linhasDoTitulo(texto, util * PX + 1, (t) => x.measureText(t).width), passo = letra * 1.25 * PX, m = 0.045 * PX;
  c.width = Math.ceil(Math.max(...ls.map((l) => x.measureText(l).width)) + 2 * m); c.height = Math.ceil(ls.length * passo + 1.3 * m);
  x.fillStyle = "#f6f1e6"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#14100c"; x.font = fonte; x.textAlign = "center"; x.textBaseline = "middle";
  ls.forEach((l, i) => x.fillText(l, c.width / 2, 0.65 * m + passo * (i + 0.5)));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const lado = ouro(), frente = new THREE.MeshBasicMaterial({ map, toneMapped: false }); // cor fixa: o foco de luz da obra não apaga as letras
  const w = c.width / PX, h = c.height / PX;
  return { malha: new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), [lado, lado, lado, lado, frente, lado]), alt: h, larg: w };
}
export function descartarCartela(m: THREE.Mesh) { m.removeFromParent(); m.geometry.dispose(); for (const mt of m.material as THREE.MeshBasicMaterial[]) { mt.map?.dispose(); mt.dispose(); } }
