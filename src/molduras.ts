// Molduras e cavaletes dos quadros (modelos do usuário, em public/galerias/molduras e public/galerias/cavaletes).
// As molduras ficam VAZIAS (sem a pintura e sem o vidro que vieram com elas): cada quadro novo ganha uma, escolhida
// pela cor e pelo estilo da pintura, e a moldura se ajusta ao tamanho dele sem esticar os cantos (só os lados retos crescem).
import * as THREE from "three";
import { ouro } from "./ouro";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

type Eixo = "z" | "y" | "-x";
export interface Moldura {
  id: string; nome: string;
  /** frente da moldura no .glb (a pintura olha para esse lado) */
  frente: Eixo;
  /** abertura (onde fica a pintura) nas coordenadas do .glb: mínimo e máximo */
  abertura: [[number, number, number], [number, number, number]];
  /** o tipo de pintura que combina: luz (0 escuro…1 claro), cor viva (0…1), calor (vermelho−azul) */
  luz: number; viva: number; calor: number;
  cavalete: "madeira" | "branco";
  /** dourada: usa o ouro único das galerias; o número é a claridade média da foto dela (0 = sem foto) */
  ouro?: number;
  /** guardada: não entra na escolha automática, só quando o usuário pedir */
  guardada?: boolean;
}

export const MOLDURAS: Moldura[] = [
  { id: "vitoriana", nome: "Dourada vitoriana", frente: "z", abertura: [[-2.139, -1.151, -0.006], [-1.296, -0.592, 0.002]], luz: 0.28, viva: 0.4, calor: 0.14, cavalete: "madeira", ouro: 0.17 },
  { id: "dourada-1520", nome: "Dourada entalhada", frente: "z", abertura: [[-0.085, -0.114, 0.006], [0.085, 0.114, 0.006]], luz: 0.3, viva: 0.32, calor: 0.1, cavalete: "madeira", ouro: 0.24 },
  { id: "art-nouveau", nome: "Art Nouveau dourada", frente: "y", abertura: [[-0.11, 0, -0.131], [0.11, 0, 0.131]], luz: 0.5, viva: 0.5, calor: 0.04, cavalete: "madeira", ouro: 0 },
  { id: "ouro-antigo", nome: "Ouro antigo com folhas", frente: "z", abertura: [[-0.686, -0.352, -0.039], [0.686, 0.352, -0.039]], luz: 0.3, viva: 0.4, calor: 0.12, cavalete: "madeira", ouro: 0, guardada: true },
  { id: "madeira-stanczyk", nome: "Madeira rústica", frente: "-x", abertura: [[0, -110.101, -150.137], [0, 110.101, 150.137]], luz: 0.38, viva: 0.42, calor: 0.18, cavalete: "madeira" },
  { id: "classica", nome: "Madeira escura com passe-partout", frente: "z", abertura: [[-0.181, -0.206, 0.004], [0.21, 0.185, 0.004]], luz: 0.42, viva: 0.18, calor: 0.0, cavalete: "madeira" },
  { id: "carvalho", nome: "Carvalho claro", frente: "z", abertura: [[-3.166, 0.178, -2.522], [-2.566, 0.978, -2.522]], luz: 0.62, viva: 0.3, calor: 0.06, cavalete: "madeira" },
  { id: "branca-vintage", nome: "Branca fina", frente: "z", abertura: [[-23.606, 66.488, 0.559], [23.606, 133.54, 0.559]], luz: 0.75, viva: 0.25, calor: 0.0, cavalete: "branco" },
  { id: "preta-fina", nome: "Preta fina", frente: "y", abertura: [[-2.295, 0.013, -0.869], [2.295, 0.013, 0.869]], luz: 0.55, viva: 0.6, calor: -0.05, cavalete: "branco" },
  { id: "colecao-retrato", nome: "Cinza moderna (em pé)", frente: "z", abertura: [[-0.381, -0.553, -1.668], [0.382, 0.552, -1.668]], luz: 0.5, viva: 0.5, calor: -0.1, cavalete: "branco" },
  { id: "colecao-paisagem", nome: "Cinza moderna (deitada)", frente: "z", abertura: [[0.761, -0.262, -1.689], [1.576, 0.264, -1.689]], luz: 0.5, viva: 0.45, calor: -0.08, cavalete: "branco" },
  { id: "colecao-pequena", nome: "Cinza moderna (pequena)", frente: "z", abertura: [[-1.192, -0.266, -1.685], [-0.76, 0.266, -1.685]], luz: 0.55, viva: 0.4, calor: -0.06, cavalete: "branco" },
];
// guardada mas fora da escolha: public/galerias/molduras/larga.glb (a pintura vem colada na moldura, numa peça só)

/** Cor média da pintura: luz, cor viva e calor (lidos numa miniatura da imagem). */
export function tomDaPintura(img: CanvasImageSource & { width: number; height: number }) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 32; const cx = cv.getContext("2d", { willReadFrequently: true })!;
  cx.drawImage(img, 0, 0, 32, 32); const d = cx.getImageData(0, 0, 32, 32).data;
  let luz = 0, viva = 0, calor = 0; const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    luz += 0.2126 * r + 0.7152 * g + 0.0722 * b; viva += mx ? (mx - mn) / mx : 0; calor += r - b;
  }
  return { luz: luz / n, viva: viva / n, calor: calor / n };
}

/** Quanto clarear as sombras de uma pintura (expoente): escura clareia mais, a que já é clara fica como é (1). luz: claridade média (0 a 1). */
export const clareiaSombras = (luz: number) => Math.min(1, 0.5 + 1.1 * luz);
/** A pintura com a cor da própria imagem: a luz da sala e o tom de cinema da câmera apagavam as sombras (pedido do usuário, 23/12: "deixar mais claro").
 *  Clareia só a claridade: a cor não lava. */
export function telaClara(mapa: THREE.Texture) {
  const k = clareiaSombras(tomDaPintura(mapa.image as HTMLImageElement).luz).toFixed(3), m = new THREE.MeshBasicMaterial({ map: mapa, toneMapped: false });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
    float luzT = max(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0004); diffuseColor.rgb = min(diffuseColor.rgb * pow(luzT, ${k} - 1.0), vec3(1.0));`); };
  m.customProgramCacheKey = () => `tela${k}`; return m;
}

/** Proporção da abertura (largura/altura) já de frente; se a moldura for "em pé" e o quadro "deitado" (ou o contrário),
 *  ela é girada 90° (os cantos são iguais), para nunca esticar demais. */
function razaoDa(m: Moldura) {
  const gira = paraFrente(m.frente), a0 = new THREE.Vector3(...m.abertura[0]).applyMatrix4(gira), a1 = new THREE.Vector3(...m.abertura[1]).applyMatrix4(gira);
  return Math.abs(a1.x - a0.x) / Math.abs(a1.y - a0.y);
}
const esticoDe = (m: Moldura, razao: number) => { let rm = razaoDa(m); if ((rm > 1) !== (razao > 1)) rm = 1 / rm; return Math.max(rm / razao, razao / rm) - 1; };

/** A moldura que mais combina com a pintura: cor e estilo parecidos E formato parecido (esticar muito fica feio:
 *  quem precisaria esticar mais de 35% perde a vez). As já usadas por obras vizinhas perdem um pouco, para variar. */
export function escolherMoldura(tom: { luz: number; viva: number; calor: number }, razao = 1.4, evitar: string[] = []) {
  let melhor = MOLDURAS[0], nota = Infinity;
  for (const m of MOLDURAS) {
    if (m.guardada) continue;
    const e = esticoDe(m, razao);
    const d = (m.luz - tom.luz) ** 2 * 2 + (m.viva - tom.viva) ** 2 + (m.calor - tom.calor) ** 2 * 3 + 0.15 * e * e + (e > 0.35 ? 1 : 0) + (evitar.includes(m.id) ? 0.02 : 0);
    if (d < nota) { nota = d; melhor = m; }
  }
  return melhor;
}

const cache = new Map<string, Promise<GLTF>>();
const carregarGlb = (url: string) => { if (!cache.has(url)) cache.set(url, new GLTFLoader().loadAsync(url)); return cache.get(url)!; };

/** Gira o que olhava para `frente` para olhar para +Z. */
function paraFrente(frente: Eixo) { return paraFrente0(frente); }
const paraFrente0 = (frente: Eixo) => new THREE.Matrix4().makeRotationX(frente === "y" ? Math.PI / 2 : 0).premultiply(new THREE.Matrix4().makeRotationY(frente === "-x" ? Math.PI / 2 : 0));

/** Moldura pronta para uma pintura de largura W e altura H (m), com a abertura centrada na origem e a frente em +Z
 *  (a pintura fica em z = 0). Escala pela menor folga e estica só os lados retos: os cantos ficam como no modelo. */
export async function montarMoldura(m: Moldura, W: number, H: number) {
  const g = await carregarGlb(`/galerias/molduras/${m.id}.glb`);
  g.scene.updateMatrixWorld(true);
  const gira = paraFrente(m.frente);
  if ((razaoDa(m) > 1) !== (W / H > 1)) gira.premultiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)); // em pé ↔ deitada
  const a0 = new THREE.Vector3(...m.abertura[0]).applyMatrix4(gira), a1 = new THREE.Vector3(...m.abertura[1]).applyMatrix4(gira);
  const ab = new THREE.Box3().setFromPoints([a0, a1]), c = ab.getCenter(new THREE.Vector3()), meia = ab.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const s = Math.min(W / 2 / meia.x, H / 2 / meia.y), dx = W / 2 - s * meia.x, dy = H / 2 - s * meia.y;
  const grupo = new THREE.Group(); grupo.name = `moldura.${m.id}`; const dourado = new Map<THREE.Material, THREE.Material>();
  g.scene.traverse((o) => {
    const ms = o as THREE.Mesh; if (!ms.isMesh) return;
    let geo = ms.geometry.clone(); geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(gira, ms.matrixWorld));
    geo = semMiolo(geo, c, meia);
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = (p.getX(i) - c.x) * s, y = (p.getY(i) - c.y) * s, z = (p.getZ(i) - c.z) * s;
      p.setXYZ(i, x + Math.sign(x) * dx, y + Math.sign(y) * dy, z);
    }
    p.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
    const nova = new THREE.Mesh(geo, m.ouro === undefined ? ms.material : emOuro(m.ouro, ms, dourado)); nova.name = "moldura"; nova.castShadow = nova.receiveShadow = true; grupo.add(nova);
  });
  // FUNDO em toda moldura (pedido do usuário): placa lisa atrás da pintura, do tamanho da moldura; nunca fica oca
  const caixa = new THREE.Box3().setFromObject(grupo), t = caixa.getSize(new THREE.Vector3()), cc = caixa.getCenter(new THREE.Vector3());
  // da MESMA COR da moldura (média da textura dela, ou a cor do material)
  const corFundo = m.ouro !== undefined ? new THREE.Color(0x6b4e25) : corDaMoldura(grupo.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(t.x * 0.98, t.y * 0.98), new THREE.MeshStandardMaterial({ color: corFundo, roughness: 0.85, side: THREE.DoubleSide }));
  fundo.position.set(cc.x, cc.y, m.ouro === undefined ? -0.004 : Math.min(-0.004, caixa.min.z + 0.002)); fundo.name = "moldura.fundo"; fundo.receiveShadow = true; grupo.add(fundo);
  return grupo;
}

/** O material dourado da moldura vira o ouro único (src/ouro.ts), sem perder o relevo e a pátina do entalhe dela. */
function emOuro(media: number, ms: THREE.Mesh, feitos: Map<THREE.Material, THREE.Material>) {
  const a = ([] as THREE.Material[]).concat(ms.material)[0] as THREE.MeshStandardMaterial;
  if (!feitos.has(a)) feitos.set(a, ouro({ side: a.side, vertexColors: a.vertexColors || !!ms.geometry.getAttribute("color"), ...(a.normalMap ? { normalMap: a.normalMap, normalScale: a.normalScale } : {}) }, media && a.map ? { mapa: a.map, media } : undefined));
  return feitos.get(a)!;
}

/** Tira restos da pintura original: triângulo com os 3 cantos dentro da abertura (com 3% de folga) sai. */
function semMiolo(geo: THREE.BufferGeometry, c: THREE.Vector3, meia: THREE.Vector3) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.getAttribute("position") as THREE.BufferAttribute;
  const mx = meia.x * 0.97, my = meia.y * 0.97, dentro = (i: number) => Math.abs(p.getX(i) - c.x) < mx && Math.abs(p.getY(i) - c.y) < my;
  const ficam: number[] = [];
  for (let t = 0; t < p.count; t += 3) if (!(dentro(t) && dentro(t + 1) && dentro(t + 2))) ficam.push(t);
  if (ficam.length * 3 === p.count) return g;
  const nova = new THREE.BufferGeometry();
  for (const [nome, at] of Object.entries(g.attributes)) {
    const a = at as THREE.BufferAttribute, k = a.itemSize, arr = new (a.array.constructor as Float32ArrayConstructor)(ficam.length * 3 * k);
    ficam.forEach((t, j) => { for (let v = 0; v < 3; v++) for (let e = 0; e < k; e++) arr[(j * 3 + v) * k + e] = a.getComponent(t + v, e); });
    nova.setAttribute(nome, new THREE.BufferAttribute(arr, k, a.normalized));
  }
  return nova;
}

/** Cor média da moldura: a textura dela lida numa miniatura (vezes a cor do material). */
function corDaMoldura(ms?: THREE.Mesh) {
  const cor = new THREE.Color(0x3a332c); if (!ms) return cor;
  const mt = ([] as THREE.Material[]).concat(ms.material)[0] as THREE.MeshStandardMaterial;
  cor.copy(mt.color ?? cor);
  const img = mt.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (img?.width) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 16; const cx = cv.getContext("2d", { willReadFrequently: true })!;
    cx.drawImage(img, 0, 0, 16, 16); const d = cx.getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = (d.length / 4) * 255; cor.multiply(new THREE.Color().setRGB(r / n, g / n, b / n, THREE.SRGBColorSpace));
  }
  return cor;
}

/** Cavaletes: a régua de baixo apoia o quadro e o TOPO DO QUADRO encosta na trava de cima (regra do usuário).
 *  Medidas no .glb: altura da régua, altura da trava, profundidade onde o quadro apoia, centro em x e inclinação. */
const CAVALETES = {
  madeira: { url: "/galerias/cavaletes/standee.glb", regua: 5.414, trava: 10.489, zApoio: 2.16, x: 0.084, incl: Math.atan2(0.93, 5.08), esconder: /White_Board/ },
  branco: { url: "/galerias/cavaletes/simples.glb", regua: 2.489, trava: 5.061, zApoio: 0.05, x: -1.0, incl: Math.atan2(0.25, 3.0), esconder: null as RegExp | null },
};
/** Cavalete na medida do quadro (altura Hq, já com moldura): devolve o cavalete e onde o quadro vai (altura da base, z e inclinação). */
export async function montarCavalete(tipo: keyof typeof CAVALETES, Hq: number) {
  const cv = CAVALETES[tipo], g = await carregarGlb(cv.url), k = (Hq * Math.cos(cv.incl)) / (cv.trava - cv.regua); // o quadro vai inclinado: a altura em pé é H·cos
  const c = g.scene.clone(true); c.traverse((o) => { const ms = o as THREE.Mesh; if (!ms.isMesh) return;
    const mt = ([] as THREE.Material[]).concat(ms.material)[0]; if (cv.esconder && (cv.esconder.test(o.name) || cv.esconder.test(mt?.name ?? ""))) ms.visible = false; ms.castShadow = ms.receiveShadow = true; });
  const grupo = new THREE.Group(); grupo.add(c); c.scale.setScalar(k); c.position.x = -cv.x * k; grupo.name = "cavalete";
  return { cavalete: grupo, base: cv.regua * k, z: cv.zApoio * k, incl: cv.incl };
}

/** Quadros com moldura sob medida (pelo nome do nó): 200 = "Amor Sacro e Amor Profano" (Ticiano, 1514), panorâmico demais para os modelos prontos. */
const SOB_MEDIDA = /^sculpture\W?200/;
const PERFIL: [number, number][] = [[0, -0.002], [0, 0.012], [0.004, 0.018], [0.01, 0.019], [0.016, 0.015], [0.02, 0.01], [0.066, 0.026], [0.069, 0.034], [0.074, 0.038], [0.08, 0.037], [0.085, 0.031], [0.09, 0.02], [0.09, -0.035]], FRISO = 5; // (para fora, para a frente), em metros num quadro de 3 m; o trecho FRISO leva o entalhe
const MEDIA_DO_FRISO = 0.116; // claridade média (linear) de friso.jpg
/** Moldura dourada do Renascimento feita sob medida: qualquer comprimento, cantos em meia-esquadria, friso entalhado que não estica. */
export async function molduraDourada(W: number, H: number) {
  const tex = await new THREE.TextureLoader().loadAsync("/galerias/salas/nogueira/friso.jpg"); tex.wrapS = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const img = tex.image as HTMLImageElement, passo = ((PERFIL[FRISO + 1][0] - PERFIL[FRISO][0]) * img.width) / img.height, grupo = new THREE.Group(); grupo.name = "moldura.sob-medida";
  const lados = [[W, H, 0], [H, W, Math.PI / 2], [W, H, Math.PI], [H, W, -Math.PI / 2]]; // comprimento, distância, giro
  const pecas = [[] as number[], [] as number[]], uvs = [[] as number[], [] as number[]], v = new THREE.Vector3(), eixo = new THREE.Vector3(0, 0, 1);
  for (const [c, d, giro] of lados) { const reps = Math.max(1, Math.round((c + 0.09) / passo));
    for (let k = 0; k + 1 < PERFIL.length; k++) { const [a, za] = PERFIL[k], [b, zb] = PERFIL[k + 1], q = k === FRISO ? 1 : 0, P = [[-c / 2 - a, d / 2 + a, za], [c / 2 + a, d / 2 + a, za], [c / 2 + b, d / 2 + b, zb], [-c / 2 - b, d / 2 + b, zb]], U = (x: number, y: number) => [((x + c / 2) / c) * reps, y];
      for (const i of [0, 1, 2, 0, 2, 3]) { v.set(P[i][0], P[i][1], P[i][2]).applyAxisAngle(eixo, giro); pecas[q].push(v.x, v.y, v.z); uvs[q].push(...U(P[i][0], i < 2 ? 0.04 : 0.96)); } } }
  const liso = ouro(), entalhe = ouro({ bumpMap: tex, bumpScale: 2 }, { mapa: tex, media: MEDIA_DO_FRISO });
  pecas.forEach((p, q) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs[q], 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, q ? entalhe : liso); m.name = "moldura"; m.castShadow = m.receiveShadow = true; grupo.add(m); });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.17, H + 0.17), new THREE.MeshStandardMaterial({ color: 0x6b4e25, roughness: 0.85, side: THREE.DoubleSide })); fundo.position.z = -0.034; fundo.name = "moldura.fundo"; grupo.add(fundo); // nunca fica oca
  return grupo;
}

/** Quadro feito por scripts/quadro-glb.py (nós "…tela", "…moldura", "…filete"): troca a moldura simples pela moldura
 *  escolhida (cor e estilo da pintura, formato parecido) e guarda em grupo.userData.quadro o cavalete e a altura total. */
export async function vestirQuadro(grupo: THREE.Object3D, evitar: string[] = []) {
  let tela: THREE.Mesh | null = null; const simples: THREE.Object3D[] = [];
  grupo.traverse((o) => { if (/tela$/.test(o.name) && (o as THREE.Mesh).isMesh) tela = o as THREE.Mesh; if (/(moldura|filete)$/.test(o.name)) simples.push(o); });
  const t = tela as THREE.Mesh | null;
  if (t && grupo.getObjectByName(t.name.replace(/tela$/, "beirada"))) { t.geometry.computeBoundingBox(); const b = t.geometry.boundingBox!; return { moldura: "nenhuma", cavalete: "madeira" as const, altura: b.max.y - b.min.y }; } // tela esticada, sem moldura (pedido do usuário)
  if (!t || !simples.some((o) => /filete$/.test(o.name))) return null; // não é quadro nosso (ex.: os de Constitucional já têm moldura)
  if (t.userData.vestido) return grupo.userData.quadro as { moldura: string; cavalete: "madeira" | "branco"; altura: number };
  t.geometry.computeBoundingBox(); const tam = t.geometry.boundingBox!.getSize(new THREE.Vector3()), W = tam.x, H = tam.y;
  const img = (t.material as THREE.MeshStandardMaterial).map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  const tom = img?.width ? tomDaPintura(img) : { luz: 0.4, viva: 0.3, calor: 0.05 };
  const sob = SOB_MEDIDA.test(t.name), m = sob ? { id: "sob-medida", cavalete: "madeira" as const } : escolherMoldura(tom, W / H, evitar);
  const mold = sob ? await molduraDourada(W, H) : await montarMoldura(m as Moldura, W, H);
  const altura = new THREE.Box3().setFromObject(mold).getSize(new THREE.Vector3()).y; // antes de pendurar: medida própria
  for (const o of simples) { o.visible = false; if (sob) o.scale.setScalar(0.5); /* escondida e menor: não entra na medida do quadro */ }
  t.add(mold); t.userData.vestido = true;
  grupo.userData.quadro = { moldura: m.id, cavalete: m.cavalete, altura };
  return grupo.userData.quadro as { moldura: string; cavalete: "madeira" | "branco"; altura: number };
}
