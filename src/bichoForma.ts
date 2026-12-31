/** O arquivo .bicho: a malha leve de um animal com todos os quadros da animação (scripts/bichos.py e bichos.mjs) e o desenho dele. */
import * as THREE from "three";
import { arredonda } from "./arredonda";
export type Trecho = "voa" | "pousa" | "bica" | "anda" | "corre" | "galopa" | /** salto de verdade do cachorro */ "pula" | "senta" | "leao" | "convite" | "esticado" | /** meio-levantado, só do cachorro */ "apoio" | "esfinge" | /** coça atrás da orelha */ "coca" | "delado" | "barriga" | "rosca" | /** de gato */ "lava" | "patinha" | "empe" | "salto" | "pao" | /** de gato: do pãozinho para sentado, esticando só as patas da frente */ "sentapao" | "arco" | /** de gato: andar subindo/descendo escada (garupa afunda / peito afunda) */ "sobe" | "desce";
export type Forma = { geo: THREE.BufferGeometry; foto: THREE.Texture; quadros: THREE.DataTexture; trechos: Partial<Record<Trecho, [number, number]>> };
const prontas = new Map<string, Promise<Forma>>();
const baixar = async (nome: string): Promise<Forma> => {
  const r = await fetch(`/galerias/salas/bichos/${nome}.bicho`); if (!r.ok) throw new Error(`bicho ${nome}: ${r.status}`); const b = await r.arrayBuffer(), h = new DataView(b).getUint32(0, true), { n, q, tri, trechos } = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))) as { n: number; q: number; tri: number; trechos: Forma["trechos"] };
  let o = 4 + h; const D0 = new Int16Array(b, o, n * q * 4); o += D0.byteLength; const U0 = new Uint16Array(b, o, n * 2); o += U0.byteLength; const I0 = new Uint16Array(b, o, tri * 3); o += Math.ceil(I0.byteLength / 4) * 4;
  const { D, U, I, n: N } = nome === "gato" ? arredonda(D0, U0, I0, n, q) : { D: D0, U: U0, I: I0, n }; // o gato ganha curvas ao carregar
  const quadros = new THREE.DataTexture(D, N, q, THREE.RGBAIntegerFormat, THREE.ShortType); quadros.internalFormat = "RGBA16I"; quadros.unpackAlignment = 2; quadros.needsUpdate = true;
  const img = await createImageBitmap(new Blob([b.slice(o)], { type: "image/webp" }), { premultiplyAlpha: "none" }), foto = new THREE.Texture(img); foto.flipY = false; foto.colorSpace = THREE.SRGBColorSpace; foto.anisotropy = 4; foto.needsUpdate = true;
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute("uv", new THREE.BufferAttribute(U, 2, true)); geo.setIndex(new THREE.BufferAttribute(I, 1)); return { geo, foto, quadros, trechos };
};
/** Planta, vaso ou estátua (um quadro só, 1 de altura): vira malha comum, com a normal junto. */
export const paradaDe = async (nome: string) => { const f = await formaDe(nome); if (!f.geo.hasAttribute("normal")) { const D = f.quadros.image.data as Int16Array, n = D.length / 4, P = f.geo.getAttribute("position"), N = new Float32Array(n * 3), v = new THREE.Vector3();
    for (let k = 0; k < n; k++) { P.setXYZ(k, D[k * 4] / 8192, D[k * 4 + 1] / 8192, D[k * 4 + 2] / 8192); const w = D[k * 4 + 3] + 32768; let x = ((w >> 8) / 255) * 2 - 1, y = ((w & 255) / 255) * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]; v.set(x, y, z).normalize().toArray(N, k * 3); }
    f.geo.setAttribute("normal", new THREE.BufferAttribute(N, 3)); f.quadros.dispose(); } return f; };
/** As 12 borboletas de asa pintada (scripts/borboletas.py): uma malha só para todas; de cada uma só se baixa a pintura (20 KB). */
export const ASAS = ["safira", "tartaruga", "limao", "almirante", "branca", "pavao", "aurora", "olhos", "cauda", "laranjinha", "creme", "dourada"] as const;
const pintada = async (nome: string): Promise<Forma> => { const [f, img] = await Promise.all([formaDe("borboleta"), fetch(`/galerias/salas/bichos/asas/${nome}.webp`).then((r) => { if (!r.ok) throw new Error(`asas ${nome}: ${r.status}`); return r.blob(); }).then((b) => createImageBitmap(b, { premultiplyAlpha: "none" }))]), foto = new THREE.Texture(img); foto.flipY = false; foto.colorSpace = THREE.SRGBColorSpace; foto.anisotropy = 4; foto.needsUpdate = true; return { ...f, foto }; };
/** Baixa cada espécie uma vez só. */
export const formaDe = (nome: string) => { let p = prontas.get(nome); if (!p) { p = baixar(nome); prontas.set(nome, p); p.catch(() => prontas.delete(nome)); } return p; };
/** Material: mistura dois quadros (x, y: linhas da foto dos quadros; z: quanto) e, na troca de jeito, mais dois. luz: cor da luz do lugar. */
export const pele = (f: Forma, luz: THREE.Color) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { foto: { value: f.foto }, quadros: { value: f.quadros }, a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, troca: { value: 0 }, luz: { value: luz } },
  vertexShader: `precision highp isampler2D; uniform isampler2D quadros; uniform vec3 a, b; uniform float troca; varying vec2 vU; varying vec3 vN;
void ler(float q, out vec3 p, out vec3 n){ ivec4 t = texelFetch(quadros, ivec2(gl_VertexID, int(q)), 0); p = vec3(t.xyz) / 8192.0; int w = t.w + 32768; vec2 e = vec2(float(w >> 8), float(w & 255)) / 255.0 * 2.0 - 1.0; n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x < 0.0 ? -1.0 : 1.0, n.y < 0.0 ? -1.0 : 1.0); }
void par(vec3 k, out vec3 p, out vec3 n){ vec3 p1, n1; ler(k.x, p, n); ler(k.y, p1, n1); p = mix(p, p1, k.z); n = mix(n, n1, k.z); }
void main(){ vU = uv; vec3 p, n; par(a, p, n); if (troca > 0.0) { vec3 q, m; par(b, q, m); p = mix(p, q, troca); n = mix(n, m, troca); } vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0); }`,
  fragmentShader: `uniform sampler2D foto; uniform vec3 luz; varying vec2 vU; varying vec3 vN;
void main(){ vec4 q = texture2D(foto, vU); if (q.a < 0.45) discard; vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); gl_FragColor = vec4(q.rgb * luz * (0.62 + 0.42 * max(dot(n, vec3(-0.35, 0.85, 0.4)), 0.0) + 0.12 * n.y), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const pintadas = new Map<string, Promise<Forma>>();
export const asaDe = (nome: string) => { let p = pintadas.get(nome); if (!p) { p = pintada(nome); pintadas.set(nome, p); p.catch(() => pintadas.delete(nome)); } return p; };
