// DIREITO CONSTITUCIONAL: a "pele" cívica das 21 salas (pedra clara, latão fosco e luz quente), escolhida pelo usuário (22/12).
import * as THREE from "three";
import { ouro } from "./ouro";
import { bica, materiaisDaAgua, type MateriaisDaAgua } from "./agua";

const foto = (nome: string, cor = true) => { const t = new THREE.Texture(); t.userData.url = `/galerias/salas/civica/${nome}.jpg`; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Uma pedra: a foto da cor e a do relevo (inclinação da superfície + brilho). */
const material = (nome: string) => { const t = foto(nome); t.userData.relevo = foto(`${nome}-relevo`, false); t.userData.relevo.anisotropy = 1; return t; };
const LADO = 3; // metros que a foto cobre
/** Placas de pedra em metros do mundo: largura x altura; mata-junta = fileiras desencontradas. O usuário gosta de peças BEM grandes. */
export const PLACA = { parede: [3, 1.5, 1], piso: [2, 2, 0], bloco: [2.4, 1.2, 1] } as const;
/** Pedra medida em metros do mundo: nunca estica. Cada placa sai de um pedaço diferente da pedra (não repete), com junta fina, chanfro,
 *  relevo e brilho tirados do próprio material. luz: quanto ela clareia por si; relevo: força do relevo; volume: 1 em peça esculpida (a luz própria desenha as curvas). */
export function pedra(map: THREE.Texture, cor: number, luz: number, op: THREE.MeshStandardMaterialParameters = {}, placa: readonly [number, number, number] = PLACA.parede, relevo = 1, volume = 0) {
  const m = new THREE.MeshStandardMaterial({ map, color: cor, roughness: 0.9, ...op }), rel = map.userData.relevo as THREE.Texture;
  m.onBeforeCompile = (s) => {
    s.uniforms.relevoMap = { value: rel }; s.uniforms.placa = { value: new THREE.Vector3(...placa) }; s.uniforms.luzPropria = { value: luz }; s.uniforms.forca = { value: relevo }; s.uniforms.volume = { value: volume };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPm = (modelMatrix * vec4(transformed, 1.0)).xyz; vNm = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPm; varying vec3 vNm; uniform sampler2D relevoMap; uniform vec3 placa; uniform float luzPropria, forca, volume;")
      .replace("#include <map_fragment>", `vec3 nm = abs(vNm); bool deitada = nm.y > max(nm.x, nm.z), deLado = nm.x > nm.z;
        vec2 uvm = deitada ? vPm.xz : deLado ? vPm.zy : vPm.xy, gx = fwidth(uvm); float px = max(gx.x, gx.y);
        vec2 pl = uvm / placa.xy; pl.x += 0.5 * placa.z * mod(floor(pl.y), 2.0); vec2 id = floor(pl), de = (fract(pl) - 0.5) * placa.xy, falta = placa.xy * 0.5 - abs(de);
        float sn = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453); vec4 sorte = fract(sn * vec4(1.0, 57.31, 113.7, 239.1)); // um sorteio por placa
        float gira = sorte.z < 0.5 ? -1.0 : 1.0; vec2 uvp = uvm * gira / ${LADO.toFixed(1)} + sorte.xy;
        diffuseColor.rgb *= texture2D(map, uvp).rgb * (0.965 + 0.07 * sorte.w);
        vec3 rl = texture2D(relevoMap, uvp).rgb * 2.0 - 1.0; vec2 incl = rl.xy * gira * forca;
        float junta = min(falta.x, falta.y), larga = 0.003, tapa = clamp((larga - junta) / px + 0.5, 0.0, 1.0) * min(1.0, 0.3 + larga / px);
        diffuseColor.rgb *= 1.0 - 0.5 * tapa;
        vec2 ch = smoothstep(0.016, 0.004, falta) * min(1.0, 0.012 / px); incl += sign(de) * ch * 0.55; // chanfro: a borda da placa cai para a junta`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * (1.0 + rl.z * 0.75) + tapa * 0.4, 0.06, 1.0);")
      .replace("#include <normal_fragment_maps>", "vec3 dm = deitada ? vec3(incl.x, 0.0, incl.y) : deLado ? vec3(0.0, incl.y, incl.x) : vec3(incl, 0.0); normal = normalize(normal + (viewMatrix * vec4(dm, 0.0)).xyz * faceDirection);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * luzPropria * clamp(1.0 + dot(incl, vec2(0.5, 0.9)), 0.55, 1.4) * mix(1.0, clamp(0.72 + 0.62 * dot(normalize(vNm), vec3(0.42, 0.52, 0.74)), 0.3, 1.35), volume);"); // a luz própria também mostra o relevo
  };
  m.customProgramCacheKey = () => "pedra"; return Object.assign(m, { relevo: rel });
}
export function materiaisCivicos() {
  const travertino = material("travertino"), crema = material("crema"), noce = material("noce"); // materiais escolhidos pelo usuário (scripts/pedra-civica.py)
  return { marmore: crema, parede: pedra(travertino, 0xfffaf2, 0.5, { roughness: 0.75 }), arenito: pedra(crema, 0xfaf0e0, 0.42, { roughness: 0.4 }, PLACA.bloco), liso: new THREE.MeshStandardMaterial({ color: 0xf1e9db, roughness: 0.55, emissive: 0x7d7566 }), claro: pedra(crema, 0xffffff, 0.45, { roughness: 0.4 }, PLACA.bloco), noite: pedra(noce, 0xb8aca0, 0.1, { roughness: 0.45 }), agua: materiaisDaAgua(false), aguaNoite: materiaisDaAgua(true),
    coluna: pedra(crema, 0xfffdf8, 0.74, { roughness: 0.36 }, [60, 60, 0], 1, 1), latao: ouro() }; // coluna: peça inteira, sem junta
}
/** LEÃO de mármore (medalhão, enviado pelo usuário): 1 m de diâmetro, de frente para +z, costas em z = 0. Carregado uma vez só. */
export type LugarDoLeao = { x: number; y: number; z: number; giro: number; d: number; /** jorra água até esta altura */ fonte?: number };
/** Fundo da boca do leão (para 1 m de diâmetro), medido no modelo: a língua começa em z = 0,08 e o lábio de baixo está em z = 0,107. */
const GARGANTA = { y: -0.084, z: 0.089 };
const garganta = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 u; void main(){ gl_FragColor = vec4(0.045, 0.035, 0.03, 0.94 * smoothstep(1.0, 0.55, length(u))); }" });
export const porLeoes = async (sala: THREE.Object3D, lugares: LugarDoLeao[], vale: () => boolean, molde: Promise<THREE.Object3D>, agua: MateriaisDaAgua) => {
  const m = await molde; if (!vale()) return [];
  return lugares.map(({ x, y, z, giro, d, fonte }) => {
    const g = new THREE.Group(), leao = m.clone(); leao.scale.setScalar(d); g.add(leao); g.position.set(x, y, z); g.rotation.y = giro; g.userData.rente = true; // os mapas mentais desviam dele
    leao.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.receiveShadow = true; const t = q.material as THREE.MeshStandardMaterial; t.color.set(0xfff6e8); t.emissive.set(0xfff6e8); t.emissiveMap = t.map; t.emissiveIntensity = 0.4; });
    if (fonte !== undefined) { // a água nasce DENTRO da garganta (atrás da abertura escura, no fundo da boca), passa por cima da língua e sai
      const furo = new THREE.Mesh(new THREE.PlaneGeometry(0.076, 0.046), garganta); furo.position.set(0, GARGANTA.y, GARGANTA.z); furo.rotation.x = -0.3; furo.raycast = () => {}; leao.add(furo);
      g.add(bica(new THREE.Vector3(0, GARGANTA.y * d, (GARGANTA.z - 0.028) * d), new THREE.Vector3(0, fonte - y, 0.5), agua, 0.019 * d)); }
    sala.add(g); return g;
  });
};
/** FONTE de três taças (enviada pelo usuário), com o mármore dela mesma. A água é nossa (src/agua.ts). */
export const porFontes = (sala: THREE.Object3D, lugares: { x: number; z: number }[], molde: THREE.Object3D) => lugares.forEach(({ x, z }) => {
  const f = molde.clone(); f.position.set(x, 0, z);
  f.traverse((o) => { const q = o as THREE.Mesh; o.raycast = () => {}; if (!q.isMesh) return; q.receiveShadow = true; const t = q.material as THREE.MeshStandardMaterial; t.emissive.set(0xfff6e8); t.emissiveMap = t.map; t.emissiveIntensity = 0.62;
    t.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= clamp(0.66 + 0.6 * dot(normalize((vec4(normal, 0.0) * viewMatrix).xyz), vec3(0.42, 0.52, 0.74)), 0.24, 1.3);"); }; // a luz própria desenha os gomos
    t.customProgramCacheKey = () => "fonte"; });
  sala.add(f); });
/** COLUNAS torsas de mármore (enviadas pelo usuário): um par diante da parede do fundo, só nas salas das fontes de duas taças (3 e 10). [x, z] */
export const RAIO_COLUNA = 0.115; // meia-largura para cada metro de altura
export const colunasDaSala = (est: string, C: number): [number, number][] => (est === "lisa" || est === "oculo" ? [-2.6, 2.6].map((x) => [x, -C + 0.62]) : []);
export const porColunas = (sala: THREE.Object3D, lugares: [number, number][], alt: number, molde: THREE.Object3D, m: THREE.Material) => lugares.map(([x, z]) => {
  const c = molde.clone(); c.scale.setScalar(alt); c.position.set(x, 0, z); c.userData.rente = true; // os mapas mentais desviam dela
  c.traverse((o) => { const q = o as THREE.Mesh; if (q.isMesh) { q.material = m; q.receiveShadow = true; } }); sala.add(c); return c; });
/** FIGURAS DOS ELEMENTOS (Museu de História Natural de Viena, enviadas pelo usuário): uma por sala, no eixo da parede do fundo, só onde ela está livre
 *  (as salas 6, 17, 18 e 20 têm janela, leões ou o mar ali). Os modelos são relevos, abertos atrás: ficam SEMPRE encostados numa parede ou laje. */
export const FIGURAS: Record<string, string> = { sanca: "ouro-1", claraboia: "ouro-2", lisa: "prata-1", pilares: "ferro-2", divisoria: "arsenico", vidro: "ar-1", zenital: "ar-2", ripado: "cobre-1", oculo: "agua", caixotoes: "ferro-1", plintos: "cobre-2", nichos: "prata-2", translucidas: "estanho", arcadas: "chumbo-1", cubo: "chumbo-2", shed: "mercurio", noturna: "fogo" };
export function porFigura(sala: THREE.Object3D, est: string, C: number, molde: THREE.Object3D, m: MateriaisCivicos) {
  // a peça vai INTEIRA, com a tábua e os painéis do original; em volta: fundo do mesmo gesso, moldura de mármore, filete de ouro, base e cimalha
  let med = { x0: -0.45, x1: 0.45, gesso: "#f3e8cf" }; molde.traverse((o) => { if (o.userData.gesso) med = o.userData as typeof med; });
  const g = new THREE.Group(), noNicho = est === "nichos", noite = est === "noturna", k = noNicho ? 0.82 : 1.12, L = (med.x1 - med.x0) * k, A = 2.46 * k, base = noNicho ? 0.79 : 0.36, fundo = 0.05, B = noNicho ? 0.09 : 0.13; g.userData.rente = true; // os mapas mentais desviam dela
  const luz = (t: THREE.MeshStandardMaterial) => { t.emissiveIntensity = 0.78; t.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= clamp(0.62 + 0.62 * dot(normalize((vec4(normal, 0.0) * viewMatrix).xyz), vec3(0.42, 0.52, 0.74)), 0.2, 1.3);"); }; t.customProgramCacheKey = () => "figura"; return t; }; // a luz própria desenha o corpo
  const caixa = (w: number, h: number, d: number, x: number, y: number, mat: THREE.Material) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); q.position.set(x, y, d / 2); q.castShadow = q.receiveShadow = true; g.add(q); };
  const pedra = noite ? m.noite : m.coluna, my = base + A / 2, LT = L + 2 * B, fio = 0.018, d = fundo + 0.09;
  caixa(L, A, fundo, 0, my, luz(new THREE.MeshStandardMaterial({ color: med.gesso, emissive: med.gesso, roughness: 0.5 })));
  for (const s of [-1, 1]) { caixa(B, A + 2 * B, d, (s * (L + B)) / 2, my, pedra); caixa(L, B, d, 0, my + (s * (A + B)) / 2, pedra); caixa(fio, A, d + 0.012, (s * (L + fio)) / 2, my, m.latao); caixa(L + 2 * fio, fio, d + 0.012, 0, my + (s * (A + fio)) / 2, m.latao); }
  if (!noNicho) { caixa(LT + 0.16, base - B, 0.66, 0, (base - B) / 2, pedra); if (!noite) { const t = base + A + B; caixa(LT + 0.08, 0.07, 0.4, 0, t + 0.035, pedra); caixa(LT + 0.2, 0.1, 0.48, 0, t + 0.12, pedra); } } // a lança do Fogo passa da cabeça: sem cimalha
  molde.scale.setScalar(k); molde.position.set((-(med.x0 + med.x1) / 2) * k, base + 0.02 * k, fundo);
  molde.traverse((o) => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.castShadow = q.receiveShadow = true; const t = q.material as THREE.MeshStandardMaterial; t.emissive.set(0xffffff); t.emissiveMap = t.map; luz(t); });
  g.add(molde); g.position.set(0, 0, -C); sala.add(g); return g;
}
export type MateriaisCivicos = ReturnType<typeof materiaisCivicos>;
