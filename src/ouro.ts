// OURO ÚNICO de todas as galerias (22/12, regra do usuário): tudo que é dourado usa este material, tirado da barra de ouro que ele enviou
// ("Fine Gold Bar"): a cor, os risquinhos do polimento e o reflexo. Dourado novo = ouro(); nunca uma cor dourada solta.
import * as THREE from "three";

const COR = 0xfdd68a; // a cor da barra (253, 224, 154), um pouco mais quente
/** O que o ouro reflete: um salão claro pintado (teto de luz, parede creme, piso). Sem isso, metal fica preto. Uma imagem pequena, feita uma vez só. */
let reflexo: THREE.CanvasTexture | null = null;
export const salao = () => {
  if (reflexo) return reflexo;
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 128);
  for (const [k, cor] of [[0, "#fffaf0"], [0.2, "#e9dcc6"], [0.42, "#b9a88c"], [0.5, "#6f604b"], [0.56, "#8d7c62"], [0.8, "#c2b195"], [1, "#a39377"]] as const) g.addColorStop(k, cor);
  x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.filter = "blur(3px)";
  x.fillStyle = "#ffffff"; for (const k of [20, 84, 148, 212]) x.fillRect(k, 14, 34, 22); // janelas de luz: o brilho que corre no metal
  x.fillStyle = "#3f3426"; for (const k of [0, 64, 128, 192]) x.fillRect(k, 40, 12, 40); // vãos escuros: o contraste que dá cara de metal
  reflexo = new THREE.CanvasTexture(c); reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace; return reflexo;
};
let riscos: THREE.Texture | null = null;
const polimento = () => { if (!riscos) { riscos = new THREE.Texture(); riscos.userData.url = "/galerias/salas/ouro.jpg"; riscos.wrapS = riscos.wrapT = THREE.RepeatWrapping; riscos.anisotropy = 4; new THREE.ImageLoader().load("/galerias/salas/ouro.jpg", (i) => { riscos!.image = i; riscos!.userData.veio = true; riscos!.needsUpdate = true; }); } return riscos; };

/** patina: foto da peça (moldura antiga); dela fica só o claro e escuro do entalhe, a cor é a do ouro. media: claridade média dessa foto (0 a 1). */
export function ouro(op: THREE.MeshStandardMaterialParameters = {}, patina?: { mapa: THREE.Texture; media: number }) {
  const m = new THREE.MeshStandardMaterial({ color: COR, metalness: 1, roughness: 0.3, envMap: salao(), envMapIntensity: 1.25, ...(patina ? { map: patina.mapa } : {}), ...op }), r = polimento();
  m.onBeforeCompile = (s) => {
    s.uniforms.riscos = { value: r }; s.uniforms.mediaDaFoto = { value: patina?.media ?? 1 };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPo; varying vec3 vNo;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPo = (modelMatrix * vec4(transformed, 1.0)).xyz; vNo = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPo; varying vec3 vNo; uniform sampler2D riscos; uniform float mediaDaFoto;")
      .replace("#include <map_fragment>", patina ? "float pat = dot(texture2D(map, vMapUv).rgb, vec3(0.3, 0.59, 0.11)) / mediaDaFoto; diffuseColor.rgb *= clamp(pow(pat, 0.6), 0.16, 1.12);" : "")
      .replace("#include <roughnessmap_fragment>", "vec3 no = abs(vNo); vec2 uo = no.y > max(no.x, no.z) ? vPo.xz : no.x > no.z ? vPo.zy : vPo.xy; float risco = texture2D(riscos, uo / 0.5).r - 0.5; float roughnessFactor = clamp(roughness + risco * 0.55, 0.08, 1.0); diffuseColor.rgb *= 1.0 - risco * 0.12;");
  };
  m.customProgramCacheKey = () => (patina ? "ouro-patina" : "ouro"); return Object.assign(m, { riscos: r });
}
