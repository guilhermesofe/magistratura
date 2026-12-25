// Poste dourado com plaquinha ao lado de cada obra (23/12, pedido do usuário; o modelo é dele: "Grand entrance, a pole with a sign").
// A legenda segue a placa de museu das regras: autor, vida, título original, tradução, data, material e medidas, onde está o original.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ouro } from "./ouro";

export interface Legenda { autor: string; vida: string; titulo: string; traducao: string; data: string; material: string; onde: string }
export type LinhaDaPlaca = { t: string; tam: number; cor: string; peso?: string; antes?: number };
/** As linhas da placa, na ordem das regras. tam: tamanho da letra em relação às outras; antes: respiro acima. */
export const linhasDaLegenda = (l: Legenda): LinhaDaPlaca[] => [
  { t: l.autor, tam: 1.25, cor: "#191919", peso: "700" }, { t: `(${l.vida})`, tam: 0.86, cor: "#4a4a4a" },
  { t: l.titulo, tam: 1.42, cor: "#191919", peso: "italic 700", antes: 0.45 }, ...(l.traducao && l.traducao !== l.titulo ? [{ t: l.traducao, tam: 1, cor: "#303030" }] : []),
  { t: l.data, tam: 0.94, cor: "#303030", antes: 0.45 }, { t: l.material, tam: 0.94, cor: "#303030" }, { t: l.onde, tam: 0.94, cor: "#303030" },
  { t: "Reprodução digital", tam: 0.8, cor: "#6a6a6a", peso: "italic 400", antes: 0.35 },
];
/** Maior letra (px) com que tudo cabe em larg × alt, sem cortar nada: linha comprida quebra em duas. mede: largura do texto com letra de 1 px. */
export function ajustar(linhas: LinhaDaPlaca[], larg: number, alt: number, mede: (t: string, peso?: string) => number) {
  const quebra = (l: LinhaDaPlaca, px: number) => { const out: string[] = []; let a = "";
    for (const p of l.t.split(" ")) { const n = a ? `${a} ${p}` : p; if (a && mede(n, l.peso) * l.tam * px > larg) { out.push(a); a = p; } else a = n; } return [...out, a]; };
  for (let px = 80; ; px -= 1) {
    const ls = linhas.map((l) => ({ ...l, partes: quebra(l, px) })), h = ls.reduce((s, l) => s + (l.partes.length * l.tam * 1.2 + (l.antes ?? 0)) * px, 0);
    if (px <= 8 || (h <= alt && ls.every((l) => l.partes.every((p) => mede(p, l.peso) * l.tam * px <= larg)))) return { px, alt: h, linhas: ls };
  }
}
const FONTE = '"Newsreader Variable", Georgia, serif', PX = 3200; // pontos por metro da placa
function pintar(l: Legenda, w: number, h: number) {
  const c = document.createElement("canvas"); c.width = Math.round(w * PX); c.height = Math.round(h * PX); const x = c.getContext("2d")!, m = 48;
  const mede = (t: string, peso = "400") => { x.font = `${peso} 100px ${FONTE}`; return x.measureText(t).width / 100; };
  const a = ajustar(linhasDaLegenda(l), c.width - 2 * m, c.height - 1.5 * m, mede);
  x.fillStyle = "#f4f1ea"; x.fillRect(0, 0, c.width, c.height); x.textBaseline = "middle"; let y = (c.height - a.alt) / 2;
  for (const li of a.linhas) { y += (li.antes ?? 0) * a.px; const p = li.tam * a.px; x.font = `${li.peso ?? "400"} ${p}px ${FONTE}`; x.fillStyle = li.cor; for (const t of li.partes) { x.fillText(t, m, y + p * 0.6); y += p * 1.2; } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}

let legendas: Promise<Record<string, Legenda>> | null = null, modelo: Promise<THREE.Object3D> | null = null;
const lerLegendas = async () => { legendas ??= fetch("/galerias/legendas.json").then((r) => r.json()); return legendas.catch(() => { legendas = null; return {} as Record<string, Legenda>; }); };
/** Nome da obra em português (o da legenda), ou null. */
export const nomeDaObra = async (chave: string) => { const l = (await lerLegendas())[chave]; return l ? l.traducao || l.titulo : null; };
/** O poste de uma obra ("galeria#obra"), com o pé na origem e a placa olhando para +z. Null: obra sem legenda em public/galerias/legendas.json. */
export async function posteDaObra(chave: string): Promise<THREE.Group | null> {
  const l = (await lerLegendas())[chave]; if (!l) return null;
  modelo ??= new GLTFLoader().loadAsync("/galerias/salas/poste-placa.glb").then((g) => g.scene); modelo.catch(() => { modelo = null; });
  const [base] = await Promise.all([modelo, ...["400", "700", "italic 400", "italic 700"].map((p) => document.fonts.load(`${p} 40px "Newsreader Variable"`).catch(() => {}))]);
  const g = new THREE.Group(), dourado = ouro(); g.name = "poste";
  base.updateMatrixWorld(true); base.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const n = new THREE.Mesh(m.geometry.clone(), dourado); n.name = m.name; n.castShadow = n.receiveShadow = true; g.add(n); });
  // a face da frente da plaquinha recebe o papel creme; em volta sobra uma beirada fina de ouro
  const geo = (g.getObjectByName("placa") as THREE.Mesh).geometry, P = geo.getAttribute("position"), N = geo.getAttribute("normal"), n = new THREE.Vector3(), cx = new THREE.Box3(), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) if (N.getZ(i) > 0.8) { n.fromBufferAttribute(N, i); cx.expandByPoint(v.fromBufferAttribute(P, i)); }
  const w = cx.max.x - cx.min.x - 0.016, h = Math.hypot(cx.max.y - cx.min.y, cx.max.z - cx.min.z) - 0.016;
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: pintar(l, w, h), toneMapped: false })); // cor fixa: lê-se igual em sala clara ou escura
  papel.name = "legenda"; papel.position.copy(cx.getCenter(v)).addScaledVector(n, 0.002); papel.rotation.x = -Math.asin(n.y); g.add(papel); return g;
}
/** Onde fica o pé do poste, na medida da obra (centro da peça na origem, a frente dela para -lado em x). s: para que lado em z.
 *  Quadro: junto da parede, a 12 cm da moldura. Escultura e vitrine: ao lado, perto da frente da peça. */
export const lugarDoPoste = (tam: THREE.Vector3, lado: number, s: number, quadro: boolean) =>
  new THREE.Vector3(quadro ? lado * (tam.x / 2 - 0.27) : -lado * tam.x * 0.3, 0, s * (tam.z / 2 + 0.12 + 0.18));
