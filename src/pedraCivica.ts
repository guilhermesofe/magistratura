// DIREITO CONSTITUCIONAL: a "pele" cívica das 21 salas (pedra clara, latão fosco e luz quente), escolhida pelo usuário (22/12).
import * as THREE from "three";
import { bica, materiaisDaAgua, type MateriaisDaAgua } from "./agua";

const foto = (nome: string) => { const t = new THREE.Texture(); t.userData.url = `/galerias/salas/civica/${nome}.jpg`; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const LADO = 2.4; // metros por repetição da foto
/** Pedra medida em metros do mundo: nunca estica, e os blocos continuam de uma peça para a outra. luz: quanto ela clareia por si. */
export function pedra(map: THREE.Texture, cor: number, luz: number, op: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ map, color: cor, roughness: 0.9, ...op });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPm = (modelMatrix * vec4(transformed, 1.0)).xyz; vNm = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm;")
      .replace("#include <map_fragment>", `vec3 nm = abs(vNm); vec2 uvm = nm.y > max(nm.x, nm.z) ? vPm.xz : nm.x > nm.z ? vPm.zy : vPm.xy; diffuseColor *= texture2D(map, uvm / ${LADO.toFixed(1)});`)
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * ${luz.toFixed(3)};`);
  };
  m.customProgramCacheKey = () => `pedra${luz}`; return m;
}
export function materiaisCivicos() {
  const travertino = foto("travertino"), marmore = foto("marmore"), arenito = foto("arenito"), noce = foto("noce"); // fotos enviadas pelo usuário (scripts/pedra-civica.py)
  return { marmore, parede: pedra(travertino, 0xfffaf2, 0.5), arenito: pedra(arenito, 0xf8f1e6, 0.36), liso: new THREE.MeshStandardMaterial({ color: 0xf1e9db, roughness: 0.55, emissive: 0x7d7566 }), claro: pedra(marmore, 0xffffff, 0.45), noite: pedra(noce, 0xb8aca0, 0.1), agua: materiaisDaAgua(marmore, false), aguaNoite: materiaisDaAgua(noce, true),
    latao: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.42, metalness: 0.3, emissive: 0x6e5429 }) };
}
/** LEÃO de mármore (medalhão, enviado pelo usuário): 1 m de diâmetro, de frente para +z, costas em z = 0. Carregado uma vez só. */
export type LugarDoLeao = { x: number; y: number; z: number; giro: number; d: number; /** jorra água até esta altura */ fonte?: number };
export const porLeoes = async (sala: THREE.Object3D, lugares: LugarDoLeao[], vale: () => boolean, molde: Promise<THREE.Object3D>, agua: MateriaisDaAgua) => {
  const m = await molde; if (!vale()) return [];
  return lugares.map(({ x, y, z, giro, d, fonte }) => {
    const g = new THREE.Group(), leao = m.clone(); leao.scale.setScalar(d); g.add(leao); g.position.set(x, y, z); g.rotation.y = giro; g.userData.rente = true; // os mapas mentais desviam dele
    leao.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.receiveShadow = true; const t = q.material as THREE.MeshStandardMaterial; t.color.set(0xfff6e8); t.emissive.set(0xfff6e8); t.emissiveMap = t.map; t.emissiveIntensity = 0.4; });
    if (fonte !== undefined) g.add(bica(new THREE.Vector3(0, -0.13 * d, 0.13 * d), new THREE.Vector3(0, fonte - y, 0.5), agua));
    sala.add(g); return g;
  });
};
export type MateriaisCivicos = ReturnType<typeof materiaisCivicos>;
