/** O VASO DE FLORES DO CAMPO do Tributário e do jardim do Administrativo: urna de pedra, cheia até a borda, com flores plantadas uma a uma
 *  (nigela, astrância, espora, espiga-branca e eucalipto de flowers.glb; moita de roseira e samambaia do usuário). Nada de terra vazia: folha embaixo, flor no meio, haste alta atrás. */
import * as THREE from "three";
import { paradaDe } from "./bichoForma";
import { SOL, sorteio, VENTO } from "./mudas";
/** planta, quantas, altura (m), até onde do meio à borda (0 a 1), quanto se deita para fora, se toma a cor da sala, tom do verde e quanto se alarga */
type Leva = { e: string; n: number; h: [number, number]; r: [number, number]; deita: number; tinge: boolean; verde: [number, number, number]; larg?: number; soFolha?: boolean };
export const LEVAS: Leva[] = [
  { e: "roseira-rosa", n: 3, h: [0.2, 0.25], r: [0, 0.2], deita: 0.3, tinge: false, verde: [2.4, 1.25, 0.55], larg: 2, soFolha: true }, // a moita baixa que fecha a terra
  { e: "samambaia-larga", n: 6, h: [0.19, 0.27], r: [0.3, 0.7], deita: 0.4, tinge: false, verde: [0.85, 0.95, 0.65] },
  { e: "eucalipto", n: 7, h: [0.32, 0.44], r: [0.6, 0.9], deita: 0.8, tinge: false, verde: [1, 1.05, 0.95] },
  { e: "espora", n: 4, h: [0.5, 0.62], r: [0, 0.5], deita: 0.4, tinge: true, verde: [1, 1, 1] },
  { e: "espiga", n: 5, h: [0.44, 0.56], r: [0.2, 0.8], deita: 0.6, tinge: false, verde: [1, 1, 1] },
  { e: "nigela", n: 14, h: [0.33, 0.46], r: [0.1, 0.95], deita: 0.75, tinge: true, verde: [1, 1, 1] },
  { e: "astrancia", n: 7, h: [0.34, 0.46], r: [0.1, 0.9], deita: 0.7, tinge: true, verde: [1, 1, 1] },
];
const TERRA = 0.915, RAIO = 0.235; // a terra dentro da urna: altura e raio, para 1 de altura
/** Planta o buquê de uma urna de altura h com o pé em (x, y, z). Devolve o alto das flores (pouso das borboletas). */
export async function plantarBuque(g: THREE.Object3D, h: number, x: number, y: number, z: number, flores: string[], luz: THREE.Color, semente: number) {
  const ac = sorteio(1000 + Math.round(Math.abs(semente) * 9973)), k = h / 1.35, topo: THREE.Vector3[] = [], eixo = new THREE.Vector3(), q = new THREE.Quaternion(), giro = new THREE.Quaternion(), M = new THREE.Matrix4(), e3 = new THREE.Vector3(), cor = new THREE.Color();
  await Promise.all(LEVAS.map(async (l, i) => {
    const pes: THREE.Matrix4[] = [], P = new Float32Array(l.n * 4), fase = ac() * 6.28; for (let j = 0; j < l.n; j++) {
      const u = (j + 0.5) / l.n, r = l.r[0] + (l.r[1] - l.r[0]) * Math.sqrt(u), a = fase + j * 2.39996 + (ac() - 0.5) * 0.5, H = (l.h[0] + (l.h[1] - l.h[0]) * ac()) * k, d = r * l.deita * (0.8 + 0.4 * ac()) + (ac() - 0.5) * 0.12;
      eixo.set(Math.sin(a), 0, -Math.cos(a)); q.setFromAxisAngle(eixo, d); giro.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ac() * 6.28); const p = new THREE.Vector3(x + Math.cos(a) * r * RAIO * h, y + TERRA * h - 0.02 * k, z + Math.sin(a) * r * RAIO * h);
      pes.push(M.compose(p, q.multiply(giro), e3.set(H * (l.larg ?? 1), H, H * (l.larg ?? 1))).clone()); if (l.tinge && i > 4) topo.push(new THREE.Vector3(0, 0.98, 0).applyMatrix4(M));
      cor.set(flores[Math.floor(ac() * flores.length)]).lerp(new THREE.Color(1, 1, 1), 0.06 + 0.22 * ac()).offsetHSL((ac() - 0.5) * 0.05, 0, 0); P.set([cor.r, cor.g, cor.b, 0.85 + 0.3 * ac()], j * 4); // nenhuma flor igual à vizinha
    }
    const f = await paradaDe(l.e), geo = f.geo.clone(); geo.setAttribute("petala", new THREE.InstancedBufferAttribute(P, 4)); const mat = new THREE.MeshBasicMaterial({ map: f.foto, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, color: luz, fog: false }), m = new THREE.InstancedMesh(geo, mat, l.n); pes.forEach((p, j) => m.setMatrixAt(j, p));
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, { vento: VENTO, sol: { value: SOL }, verde: { value: new THREE.Vector3(...l.verde) }, terra: { value: y + TERRA * h }, urna: { value: new THREE.Vector4(x, y, z, h) }, k: { value: k } });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 petala; uniform float vento, terra, k; uniform vec3 sol; uniform vec4 urna; varying vec4 vPet; varying float vLuz;").replace("#include <begin_vertex>", `#include <begin_vertex>
  { vPet = petala; mat3 R = mat3(instanceMatrix); vec3 o = instanceMatrix[3].xyz, n = normalize(R * normal), p = (instanceMatrix * vec4(position, 1.0)).xyz; // a luz atravessa a pétala e a folha; lá no miolo, perto da terra, é sombra
    float q = position.y * position.y * 0.02; transformed.x += q * sin(vento * 1.2 + o.x * 7.0 + o.z * 5.0); transformed.z += q * sin(vento * 0.9 + o.z * 9.0);
    { vec3 w = (instanceMatrix * vec4(transformed, 1.0)).xyz; float r = length(w.xz - urna.xz) / urna.w, piso = r < 0.35 ? mix(0.925, 1.025, smoothstep(0.205, 0.255, r)) : 1.025 - (r - 0.35) * 2.0, falta = max(0.0, urna.y + piso * urna.w - w.y); // a folha nunca atravessa a pedra: passa por cima da borda e cai por fora (usuário)
      transformed += inverse(R) * vec3(0.0, falta, 0.0); p.y += falta; }
    vLuz = (0.62 + 0.3 * abs(dot(n, sol)) + 0.14 * max(0.0, dot(n, sol)) + 0.08 * n.y) * mix(0.34, 1.0, smoothstep(-0.02, 0.2, (p.y - terra) / k)); }`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vPet; varying float vLuz; uniform vec3 verde;").replace("#include <map_fragment>", `#include <map_fragment>
  { vec3 t = texture2D(map, vMapUv).rgb; float m = max(max(t.r, t.b), 1e-3), pe = ${l.tinge ? "smoothstep(0.02, 0.12, (m - t.g) / m)" : "0.0"}, viva = 1.0 - min(t.r, min(t.g, t.b)) / max(m, t.g); // as veias e o claro do meio da pétala ficam
    float claro = pow(max(m, t.g), 1.15); vec3 c = mix(vec3(claro) * vec3(1.0, 0.98, 0.94), vPet.rgb * claro * 1.5, smoothstep(0.0, 0.45, viva)); diffuseColor.rgb = diffuse * vLuz * vPet.a * mix(t * verde, c, pe);${l.soFolha ? " if (t.r > t.g) discard;" : ""} }`); };
    mat.customProgramCacheKey = () => `buque${l.tinge}${l.soFolha}`; m.name = `buque-${l.e}`; m.raycast = () => {}; m.computeBoundingSphere(); g.add(m);
  }));
  return topo.sort((a, b) => b.y - a.y);
}
