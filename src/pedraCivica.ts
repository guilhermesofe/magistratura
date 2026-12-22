// DIREITO CONSTITUCIONAL: a "pele" cívica das 21 salas (pedra clara, latão fosco e luz quente), escolhida pelo usuário (22/12).
import * as THREE from "three";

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
/** Água rasa e clara sobre pedra (espelho d'água): redes de luz pintadas uma vez só. */
function agua() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!, im = c.createImageData(256, 256), T = 2 * Math.PI / 256;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = Math.sin(3 * x * T + 1.7 * Math.sin(2 * y * T)) + Math.sin(4 * y * T + 1.5 * Math.sin(3 * x * T + 1)) + Math.sin(2 * (x + y) * T + Math.sin(5 * x * T)), k = Math.exp(-Math.abs(a) / 0.22), i = (y * 256 + x) * 4;
    im.data[i] = 150 + 80 * k; im.data[i + 1] = 203 + 42 * k; im.data[i + 2] = 216 + 32 * k; im.data[i + 3] = 255; }
  c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return pedra(t, 0xffffff, 0.45, { roughness: 0.15, transparent: true, opacity: 0.62 });
}
export function materiaisCivicos() {
  const travertino = foto("travertino"), marmore = foto("marmore"), arenito = foto("arenito"), noce = foto("noce"); // fotos enviadas pelo usuário (scripts/pedra-civica.py)
  return { marmore, parede: pedra(travertino, 0xfffaf2, 0.5), arenito: pedra(arenito, 0xf8f1e6, 0.36), claro: pedra(marmore, 0xffffff, 0.45), noite: pedra(noce, 0xb8aca0, 0.1), agua: agua(),
    latao: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.42, metalness: 0.3, emissive: 0x6e5429 }) };
}
/** LEÃO de mármore (medalhão, enviado pelo usuário): 1 m de diâmetro, de frente para +z, costas em z = 0. Carregado uma vez só. */
export type LugarDoLeao = { x: number; y: number; z: number; giro: number; d: number; /** jorra água até esta altura */ fonte?: number };
export const porLeoes = async (sala: THREE.Object3D, lugares: LugarDoLeao[], vale: () => boolean, molde: Promise<THREE.Object3D>) => {
  const m = await molde; if (!vale()) return [];
  return lugares.map(({ x, y, z, giro, d, fonte }) => {
    const g = new THREE.Group(), leao = m.clone(); leao.scale.setScalar(d); g.add(leao); g.position.set(x, y, z); g.rotation.y = giro; g.userData.rente = true; // os mapas mentais desviam dele
    leao.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.receiveShadow = true; const t = q.material as THREE.MeshStandardMaterial; t.color.set(0xfff6e8); t.emissive.set(0xfff6e8); t.emissiveMap = t.map; t.emissiveIntensity = 0.4; });
    if (fonte !== undefined) { const b = y - fonte, a = -0.13 * d, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, a, 0.13 * d), new THREE.Vector3(0, a - 0.02, 0.42), new THREE.Vector3(0, -b, 0.5));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.022, 8), new THREE.MeshStandardMaterial({ color: 0xd6eef4, emissive: 0x5d7f88, roughness: 0.1, transparent: true, opacity: 0.6 })));
      const onda = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.17, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); onda.rotation.x = -Math.PI / 2; onda.position.set(0, -b + 0.006, 0.5); g.add(onda); }
    sala.add(g); return g;
  });
};
export type MateriaisCivicos = ReturnType<typeof materiaisCivicos>;
