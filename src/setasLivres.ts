// Setas que saem de uma obra ou de uma esfera de categoria (pedido do usuário, 27/12). As que saem de um balão ficam no mapa dele (mapaMental.ts).
import * as THREE from "three";
import type { Alvo } from "./mapaMental";
/** Uma ponta da seta: um balão (m: mapa, no: ideia) ou um lugar de obra, esfera ou sala. */
export type Ponta = { m: string; no: string } | Alvo;
export interface SetaLivre { id: string; a: Ponta; b: Ponta; cor?: string }
/** Guardadas pelo nome fixo da sala, como os mapas e as esferas. */
export type SetasPorSala = Record<string, SetaLivre[]>;
export const ehBalao = (p: Ponta): p is { m: string; no: string } => "m" in p;
/** Duas pontas na mesma coisa (o mesmo balão)? Na obra e na esfera, dois pontos diferentes dela valem (na esfera, p é o ponto tocado, em relação ao meio dela). */
export const mesmaPonta = (a: Ponta, b: Ponta) => (ehBalao(a) ? ehBalao(b) && a.m === b.m && a.no === b.no : !ehBalao(b) && !!a.o && a.o === b.o && Math.hypot(...a.p.map((v, i) => v - b.p[i])) < (a.o.startsWith("esfera#") ? 0.06 : 0.03));
/** Troca (ou põe) uma seta; null tira. */
export function comSetaLivre(m: SetasPorSala, sala: string, id: string, s: SetaLivre | null): SetasPorSala {
  const l = m[sala] ?? [], novo = l.some((x) => x.id === id) ? l.flatMap((x) => (x.id === id ? (s ? [s] : []) : [x])) : s ? [...l, s] : l, { [sala]: _s, ...r } = m;
  return novo.length ? { ...r, [sala]: novo } : r;
}
/** Uma ponta já no mundo. n: para onde a superfície olha (a esfera, solta no ar, não tem). borda: de onde a seta sai, indo na direção dada. */
export interface PontaNoMundo { p: THREE.Vector3; n?: THREE.Vector3; borda?: (para: THREE.Vector3) => THREE.Vector3 }
/** A curva da seta: sai para a frente da superfície e sobe um pouco; entre paredes diferentes ou longe, passa acima da cabeça. */
export function curvaPeloAr(a: PontaNoMundo, b: PontaNoMundo): THREE.CubicBezierCurve3 {
  const p0 = a.borda?.(b.p) ?? a.p.clone(), p1 = b.borda?.(a.p) ?? b.p.clone(), d = p0.distanceTo(p1), na = a.n ?? b.n, nb = b.n ?? a.n, alto = Math.max(2.6, Math.max(p0.y, p1.y) + 0.15);
  if (d > 7 || (a.n && b.n && a.n.dot(b.n) < 0.3 && d > 3)) { const sobe = (p: THREE.Vector3, n?: THREE.Vector3) => p.clone().addScaledVector(n ?? new THREE.Vector3(), 0.1).setY(p.y + Math.max(0.15, (alto - (p0.y + p1.y) / 2) / 0.75)); return new THREE.CubicBezierCurve3(p0, sobe(p0, na), sobe(p1, nb), p1); }
  const v = p1.clone().sub(p0), ctrl = (t: number, n?: THREE.Vector3) => { const c = p0.clone().addScaledVector(v, t); c.y += d * 0.12; return n ? c.addScaledVector(n, d * 0.12) : c; };
  return new THREE.CubicBezierCurve3(p0, ctrl(0.32, na), ctrl(0.68, nb), p1);
}
