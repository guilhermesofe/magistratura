// DIREITO CONSTITUCIONAL: a "pele" cívica das 21 salas (pedra clara, latão fosco e luz quente), escolhida pelo usuário (22/12).
import * as THREE from "three";
import { bica, materiaisDaAgua, type MateriaisDaAgua } from "./agua";

const foto = (nome: string, cor = true) => { const t = new THREE.Texture(); t.userData.url = `/galerias/salas/civica/${nome}.jpg`; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Uma pedra: a foto da cor e a do relevo (inclinação da superfície + brilho). */
const material = (nome: string) => { const t = foto(nome); t.userData.relevo = foto(`${nome}-relevo`, false); return t; };
const LADO = 3; // metros que a foto cobre
/** Placas de pedra em metros do mundo: largura x altura; mata-junta = fileiras desencontradas. O usuário gosta de peças BEM grandes. */
export const PLACA = { parede: [3, 1.5, 1], piso: [2, 2, 0], bloco: [2.4, 1.2, 1] } as const;
/** Pedra medida em metros do mundo: nunca estica. Cada placa sai de um pedaço diferente da pedra (não repete), com junta fina, chanfro,
 *  relevo e brilho tirados do próprio material. luz: quanto ela clareia por si; relevo: força do relevo. */
export function pedra(map: THREE.Texture, cor: number, luz: number, op: THREE.MeshStandardMaterialParameters = {}, placa: readonly [number, number, number] = PLACA.parede, relevo = 1) {
  const m = new THREE.MeshStandardMaterial({ map, color: cor, roughness: 0.9, ...op }), rel = map.userData.relevo as THREE.Texture;
  m.onBeforeCompile = (s) => {
    s.uniforms.relevoMap = { value: rel }; s.uniforms.placa = { value: new THREE.Vector3(...placa) }; s.uniforms.luzPropria = { value: luz }; s.uniforms.forca = { value: relevo };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPm = (modelMatrix * vec4(transformed, 1.0)).xyz; vNm = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm; uniform sampler2D relevoMap; uniform vec3 placa; uniform float luzPropria, forca;")
      .replace("#include <map_fragment>", `vec3 nm = abs(vNm); bool deitada = nm.y > max(nm.x, nm.z), deLado = nm.x > nm.z;
        vec2 uvm = deitada ? vPm.xz : deLado ? vPm.zy : vPm.xy, gx = dFdx(uvm), gy = dFdy(uvm); float px = max(length(gx), length(gy));
        vec2 pl = uvm / placa.xy; pl.x += 0.5 * placa.z * mod(floor(pl.y), 2.0); vec2 id = floor(pl), de = (fract(pl) - 0.5) * placa.xy, falta = placa.xy * 0.5 - abs(de);
        vec4 sorte = fract(sin(vec4(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)), dot(id, vec2(75.7, 91.3)))) * 43758.5453);
        float gira = sorte.z < 0.5 ? -1.0 : 1.0; vec2 uvp = uvm * gira / ${LADO.toFixed(1)} + sorte.xy;
        diffuseColor.rgb *= textureGrad(map, uvp, gx / ${LADO.toFixed(1)}, gy / ${LADO.toFixed(1)}).rgb * (0.965 + 0.07 * sorte.w);
        vec3 rl = textureGrad(relevoMap, uvp, gx / ${LADO.toFixed(1)}, gy / ${LADO.toFixed(1)}).rgb * 2.0 - 1.0; vec2 incl = rl.xy * gira * forca;
        float junta = min(falta.x, falta.y), larga = 0.003, tapa = clamp((larga - junta) / px + 0.5, 0.0, 1.0) * min(1.0, 0.3 + larga / px);
        diffuseColor.rgb *= 1.0 - 0.5 * tapa;
        vec2 ch = smoothstep(0.016, 0.004, falta) * min(1.0, 0.012 / px); incl += sign(de) * ch * 0.55; // chanfro: a borda da placa cai para a junta`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * (1.0 + rl.z * 0.75) + tapa * 0.4, 0.06, 1.0);")
      .replace("#include <normal_fragment_maps>", "vec3 dm = deitada ? vec3(incl.x, 0.0, incl.y) : deLado ? vec3(0.0, incl.y, incl.x) : vec3(incl, 0.0); normal = normalize(normal + (viewMatrix * vec4(dm, 0.0)).xyz * faceDirection);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * luzPropria * clamp(1.0 + dot(incl, vec2(0.5, 0.9)), 0.55, 1.4);"); // a luz própria também mostra o relevo
  };
  m.customProgramCacheKey = () => "pedra"; return Object.assign(m, { relevo: rel });
}
export function materiaisCivicos() {
  const travertino = material("travertino"), crema = material("crema"), noce = material("noce"); // materiais escolhidos pelo usuário (scripts/pedra-civica.py)
  return { marmore: crema, parede: pedra(travertino, 0xfffaf2, 0.5, { roughness: 0.75 }), arenito: pedra(crema, 0xfaf0e0, 0.42, { roughness: 0.4 }, PLACA.bloco), liso: new THREE.MeshStandardMaterial({ color: 0xf1e9db, roughness: 0.55, emissive: 0x7d7566 }), claro: pedra(crema, 0xffffff, 0.45, { roughness: 0.4 }, PLACA.bloco), noite: pedra(noce, 0xb8aca0, 0.1, { roughness: 0.45 }), agua: materiaisDaAgua(false), aguaNoite: materiaisDaAgua(true),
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
