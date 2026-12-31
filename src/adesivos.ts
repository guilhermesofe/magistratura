// Adesivos (stickers) colados na obra. O banco fica em public/adesivos/adesivos.json (montado por scripts/adesivos.py) e só é lido quando
// há adesivo colado ou o painel abre. Cada adesivo é um plano leve preso à peça: aparece na obra aberta e na galeria, no mesmo lugar.
import * as THREE from "three";
import type { P3 } from "./contorno";
import { listarPreferencias, salvarPreferencia } from "./db";

export interface ItemAdesivo { i: string; n: string; k: string; c: string; b: string; w?: number; h?: number; /** matérias (aba "Matérias") */ m?: string[]; /** figurinha do usuário: a própria imagem (data:) */ u?: string; /** tirada da coleção (a imagem fica: pode estar colada em algum lugar) */ fora?: 1 }
/** s: figura; p: ponto na peça; n: para onde olha; t: altura (m); g: giro (radianos). */
export interface Adesivo { id: string; s: string; p: P3; n: P3; t: number; g: number }
export type AdesivosPorObra = Record<string, Adesivo[]>;

let banco: Promise<ItemAdesivo[]> | null = null;
const bancoDoApp = () => (banco ??= fetch("/adesivos/adesivos.json").then((r) => { if (!r.ok) throw new Error(`banco de adesivos: ${r.status}`); return r.json() as Promise<ItemAdesivo[]>; }).catch((e) => { banco = null; throw e; }));
// ——— figurinhas do usuário (importadas do computador): uma preferência por figura, já reduzida; ids em ordem de chegada ———
export const MINHAS = "Minhas", PREFIXO_MEU = "adesivos.meu.";
let meus: Promise<ItemAdesivo[]> | null = null;
export const meusAdesivos = () => (meus ??= listarPreferencias(PREFIXO_MEU).then((l) => l.flatMap((p) => { try { return [JSON.parse(p.valor ?? "") as ItemAdesivo]; } catch { return []; } })).catch((e) => { meus = null; throw e; }));
/** Todos: as do usuário primeiro (as mais novas na frente). Se o banco falhar, as do app continuam aparecendo. */
export const bancoDeAdesivos = async () => { const [app, m] = await Promise.all([bancoDoApp(), meusAdesivos().catch(() => [])]); return m.length ? [...[...m].reverse(), ...app] : app; };
async function guardarMeu(x: ItemAdesivo) { await salvarPreferencia(PREFIXO_MEU + x.i, JSON.stringify(x)); const l = await meusAdesivos().catch(() => [] as ItemAdesivo[]); meus = Promise.resolve([...l.filter((q) => q.i !== x.i), x].sort((a, b) => (a.i < b.i ? -1 : 1))); }
/** Some da coleção; onde já estiver colada, continua. */
export const tirarMeu = (x: ItemAdesivo) => guardarMeu({ ...x, fora: 1 });
export const nomeDoArquivo = (n: string) => n.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim() || "Minha figurinha";
const LADO = 512, LADO_MAX = 1600; // a figurinha vira um quadrado: do tamanho dela, entre estes dois (px). Quadro com texto precisa dos pontos (usuário, 31/12: "nao da pra ler")
export const ladoDaFigurinha = (w: number, h: number) => Math.min(LADO_MAX, Math.max(LADO, Math.round(Math.max(w, h))));
/** Tamanho padrão: o desenho inteiro, centralizado, encostando nas bordas do quadrado (imagem pequena cresce, grande diminui; nunca estica nem corta). */
export function encaixe(w: number, h: number, lado = LADO) { const k = lado / Math.max(w, h), lw = w * k, lh = h * k; return { x: (lado - lw) / 2, y: (lado - lh) / 2, w: lw, h: lh }; }
/** Parte da imagem que tem desenho (sem as sobras transparentes em volta); null: imagem toda transparente. */
export function recorteUtil(px: Uint8ClampedArray, w: number, h: number) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
let ordem = 0;
/** Importa uma imagem do computador: tira as sobras transparentes, deixa no tamanho padrão e guarda no banco. */
export async function importarAdesivo(f: File): Promise<ItemAdesivo> {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const nw = img.naturalWidth || LADO, nh = img.naturalHeight || LADO, tela = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext("2d", { willReadFrequently: true })!; x.imageSmoothingQuality = "high"; return [c, x] as const; };
    const k0 = Math.min(1, LADO_MAX / Math.max(nw, nh)), [a, ax] = tela(nw * k0, nh * k0); ax.drawImage(img, 0, 0, a.width, a.height);
    const r = recorteUtil(ax.getImageData(0, 0, a.width, a.height).data, a.width, a.height); if (!r) throw new Error("imagem vazia");
    const lado = ladoDaFigurinha(r.w, r.h), q = encaixe(r.w, r.h, lado), [c, cx] = tela(lado, lado); cx.drawImage(a, r.x, r.y, r.w, r.h, q.x, q.y, q.w, q.h);
    const x: ItemAdesivo = { i: `meu-${Date.now().toString(36)}-${(ordem++).toString(36).padStart(3, "0")}`, n: nomeDoArquivo(f.name), k: "minha figurinha", c: MINHAS, b: "", w: c.width, h: c.height, u: c.toDataURL("image/webp", 0.92) };
    await guardarMeu(x); return x;
  } finally { URL.revokeObjectURL(url); }
}

export const figura = (x: ItemAdesivo, alt = 256) => { if (x.u) return x.u; const w = x.w ?? 32, h = x.h ?? 32;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${(alt * w) / h}" height="${alt}" viewBox="0 0 ${w} ${h}">${x.b}</svg>`)}`; };

/** Largura ÷ altura do adesivo pronto (com a borda branca). */
export const propDoAdesivo = (x: ItemAdesivo) => (((x.w ?? 32) / (x.h ?? 32)) * 224 + 32) / 256;

const semAcento = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Busca por nome ou assunto, sem ligar para acento; quem tem a palavra no nome vem primeiro. */
export function buscarAdesivos(l: ItemAdesivo[], busca: string, categoria: string | null): ItemAdesivo[] {
  l = l.filter((x) => !x.fora); const ps = semAcento(busca).split(/\s+/).filter(Boolean);
  if (!ps.length) return categoria ? l.filter((x) => x.c === categoria || x.m?.includes(categoria)).sort((a, b) => +(a.c === "Palavras") - +(b.c === "Palavras")) /* figuras antes das palavras */ : l;
  const nota = (x: ItemAdesivo) => { const n = ` ${semAcento(x.n)}`, k = ` ${semAcento(`${x.k} ${(x.m ?? []).join(" ")}`)}`; let s = 0; for (const p of ps) { if (n.includes(` ${p}`)) s += 2; else if (k.includes(` ${p}`)) s += 1; else return 0; } return s; };
  return l.map((x) => [x, nota(x)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([x]) => x);
}

const texturas = new Map<string, Promise<{ tex: THREE.Texture; prop: number }>>();
/** Figura com a borda branca de adesivo recortado. */
function textura(s: string) {
  if (!texturas.has(s)) texturas.set(s, (async () => {
    const x = (await bancoDeAdesivos()).find((q) => q.i === s); if (!x) throw new Error(`adesivo desconhecido: ${s}`);
    const img = new Image(); img.src = figura(x, 224); await img.decode();
    const e = x.u ? Math.max(2, (x.h ?? LADO) / 224) : 1 /* a figura do usuário não é desenho: vai com todos os pontos que tem */, iw = (224 * e * (x.w ?? 32)) / (x.h ?? 32), ih = 224 * e, m = 16 * e, c = document.createElement("canvas"), b = document.createElement("canvas"); c.width = b.width = iw + 2 * m; c.height = b.height = ih + 2 * m;
    const bx = b.getContext("2d")!; bx.drawImage(img, m, m, iw, ih); bx.globalCompositeOperation = "source-in"; bx.fillStyle = "#fff"; bx.fillRect(0, 0, b.width, b.height);
    const cx = c.getContext("2d")!; for (let k = 0; k < 24; k++) cx.drawImage(b, 10 * e * Math.cos((k / 12) * Math.PI), 10 * e * Math.sin((k / 12) * Math.PI)); cx.drawImage(img, m, m, iw, ih);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { tex, prop: c.width / c.height };
  })().catch((e) => { texturas.delete(s); throw e; }));
  return texturas.get(s)!;
}

const plano = new THREE.PlaneGeometry(1, 1);
function ajeitar(m: THREE.Object3D, a: Adesivo) {
  const n = new THREE.Vector3(...a.n).normalize(), cima = Math.abs(n.y) > 0.95 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  const x = cima.clone().cross(n).normalize(), y = n.clone().cross(x);
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, n)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a.g));
  m.position.set(...a.p); m.scale.set(a.t * ((m.userData.prop as number) || 1), a.t, 1);
}
/** Deixa a peça com exatamente estes adesivos (põe, muda e tira só o que mudou). */
export function colarNaPeca(peca: THREE.Object3D, lista: Adesivo[], chave?: string) {
  const ja = (peca.userData.adesivos ??= new Map<string, THREE.Mesh>()) as Map<string, THREE.Mesh>;
  for (const [id, m] of ja) if (!lista.some((a) => a.id === id)) { m.removeFromParent(); (m.material as THREE.Material).dispose(); ja.delete(id); }
  for (const [i, a] of lista.entries()) {
    let m = ja.get(a.id);
    if (!m) {
      m = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, fog: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      m.visible = false; m.renderOrder = 3; m.userData.adesivo = a.id; if (chave) m.userData.chave = chave; ja.set(a.id, m); peca.add(m);
      const novo = m; textura(a.s).then(({ tex, prop }) => { if (ja.get(a.id) !== novo) return; const mt = novo.material as THREE.MeshBasicMaterial; mt.map = tex; mt.needsUpdate = true;
        novo.userData.prop = prop; novo.scale.x = novo.scale.y * prop; novo.visible = true; }).catch((e) => console.error(e));
    }
    ajeitar(m, a); m.renderOrder = 3 + i / 1000; // um sobre o outro: o último da lista fica por cima
  }
}

/** Põe um adesivo por cima (ou por baixo) de todos os outros da obra. */
export const mudarCamada = (l: Adesivo[], id: string, frente: boolean) => { const a = l.filter((q) => q.id === id), r = l.filter((q) => q.id !== id); return frente ? [...r, ...a] : [...a, ...r]; };

const seVe = (o: THREE.Object3D | null): boolean => !o || (o.visible && seVe(o.parent));
/** Onde o adesivo cola: no ponto sob o mouse, deitado na superfície e para fora dela o bastante para não afundar. 9 raios, só ao soltar. */
export function lugarDoAdesivo(ndc: THREE.Vector2, cam: THREE.Camera, peca: THREE.Object3D, t: number, prop = 1): { p: P3; n: P3 } | null {
  const ray = new THREE.Raycaster();
  const bate = (o?: THREE.Vector3) => { if (o) ray.set(cam.getWorldPosition(new THREE.Vector3()), o.clone().sub(cam.getWorldPosition(new THREE.Vector3())).normalize()); else ray.setFromCamera(ndc, cam);
    const h = ray.intersectObject(peca, true).find((q) => (q.object as THREE.Mesh).isMesh && !q.object.userData.adesivo && seVe(q.object)); if (!h) return null; // só superfície que se vê: fio, linha e peça escondida não seguram adesivo
    const n = h.face ? h.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(h.object.matrixWorld)) : ray.ray.direction.clone().negate(); if (n.dot(ray.ray.direction) > 0) n.negate(); return { p: h.point.clone(), n }; };
  peca.updateMatrixWorld(true); const c = bate(); if (!c) return null;
  const olho = cam.getWorldPosition(new THREE.Vector3()).sub(c.p).normalize(), lx = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion())), ly = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()));
  const viz = Array.from({ length: 8 }, (_, k) => { const a = (k * Math.PI) / 4; return bate(c.p.clone().addScaledVector(lx, Math.cos(a) * t * prop * 0.48).addScaledVector(ly, Math.sin(a) * t * 0.48)); })
    .filter((h): h is NonNullable<typeof h> => !!h && h.p.distanceTo(c.p) < t * Math.max(1, prop) * 1.2);
  const n = [c, ...viz].reduce((s, h) => s.add(h.n), new THREE.Vector3()).normalize(); if (!(n.dot(olho) > 0.35)) n.copy(olho);
  const fora = Math.min(t * 0.5, Math.max(0, ...viz.map((h) => h.p.clone().sub(c.p).dot(n)))) + 0.004;
  const inv = peca.matrixWorld.clone().invert(), p = c.p.addScaledVector(n, fora).applyMatrix4(inv), nl = n.transformDirection(inv), r = (v: THREE.Vector3) => v.toArray().map((q) => +q.toFixed(4)) as P3;
  return { p: r(p), n: r(nl) };
}
