// Uma obra do palácio sozinha, em 3D, num cenário escuro com luz de holofote (o holofote não aparece).
// O GLTFLoader tira os pontos dos nomes ("sculpture.100" vira "sculpture100").
// Arrastar gira em volta da obra; a roda (ou pinça) dá zoom. A obra sai do próprio .glb da galeria (nós "sculpture.<obra>…").
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Maximize2, Minimize2 } from "lucide-react";
import { montarCavalete, vestirQuadro } from "../molduras";
import { QuadroDoNumero } from "./QuadroDoNumero";

export interface NumeroNaObra { n: number; p: [number, number, number]; texto?: string; tam?: number }
interface Extras {
  numeros?: NumeroNaObra[]; cor?: string; chave?: string;
  /** na obra aberta: mudar texto/tamanho, tirar e arrastar um número (tudo salva sozinho) */
  onMudarNumero?: (n: number, muda: { texto?: string; tam?: number }) => void; onTirarNumero?: (n: number) => void; onMoverNumero?: (n: number, p: [number, number, number]) => void;
}

const cache = new Map<string, Promise<GLTF>>();
export const carregar = (galeria: string) => {
  if (!cache.has(galeria)) cache.set(galeria, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/${galeria}.glb`));
  return cache.get(galeria)!;
};

function Cena({ galeria, obra, style, onAmpliar, grande, numeros = [], cor = "#c0392b", chave, onMudarNumero, onTirarNumero, onMoverNumero }: { galeria: string; obra: string; style: React.CSSProperties; onAmpliar: () => void; grande: boolean } & Extras) {
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef(numeros); nums.current = numeros;
  const arrasta = useRef<number | null>(null); // número sendo arrastado para outro ponto da obra
  const moverCb = useRef(onMoverNumero); moverCb.current = onMoverNumero;
  const [estado, setEstado] = useState<"carregando" | "pronto" | "sem">("carregando");
  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    el.prepend(r.domElement);
    Object.assign(r.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });

    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0x0d0c0b);
    cena.fog = new THREE.Fog(0x0d0c0b, 6, 18);
    cena.add(new THREE.HemisphereLight(0x9a8f80, 0x0a0908, 0.25)); // quase escuro: o que se vê é o holofote
    const holofote = new THREE.SpotLight(0xffd6a3, 60, 0, Math.PI / 7, 0.45, 1.6); // luz quente (1,0 · 0,84 · 0,64)
    holofote.castShadow = true; holofote.shadow.mapSize.set(2048, 2048); holofote.shadow.bias = -0.0004;
    cena.add(holofote, holofote.target);
    const contra = new THREE.DirectionalLight(0x8090a0, 0.25); cena.add(contra); // recorte suave por trás
    const chao = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.95 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

    const cam = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
    const ctl = new OrbitControls(cam, r.domElement);
    ctl.enabled = grande; ctl.enableDamping = true; ctl.enablePan = false; ctl.maxPolarAngle = Math.PI * 0.5 - 0.02; // gira para onde quiser, sem atravessar o chão
    let vivo = true, quadro = 0;
    let obraGrupo: THREE.Group | null = null;

    carregar(galeria).then(async (g) => {
      if (!vivo) return;
      const { grupo, vazio, giro: giro0 } = pecasDaObra(g, obra);
      if (vazio) { setEstado("sem"); return; }
      grupo.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; } });
      // QUADRO: moldura escolhida pela pintura e, em pé no chão, um CAVALETE (o topo do quadro encosta na trava de cima)
      const q = await vestirQuadro(grupo).catch(() => null);
      if (!vivo) return;
      let giro = giro0;
      const base = new THREE.Group(); cena.add(base);
      if (q) {
        const { cavalete, base: alturaRegua, z, incl } = await montarCavalete(q.cavalete, q.altura);
        if (!vivo) return;
        // só o que aparece (a moldura simples escondida não conta)
        grupo.updateMatrixWorld(true); const bb = new THREE.Box3();
        grupo.traverseVisible((o) => { if ((o as THREE.Mesh).isMesh) bb.expandByObject(o); });
        const c = bb.getCenter(new THREE.Vector3());
        grupo.position.set(-c.x, -bb.min.y, -bb.min.z); // costas em z = 0, base em y = 0
        const pose = new THREE.Group(); pose.add(grupo); pose.rotation.x = -incl; pose.position.set(0, alturaRegua, z + 0.02); // 2 cm de folga: a moldura não entra no cavalete
        base.add(cavalete, pose); giro = 0;
      } else {
        const bb = new THREE.Box3().setFromObject(grupo), c = bb.getCenter(new THREE.Vector3());
        grupo.position.set(-c.x, -bb.min.y, -c.z); base.add(grupo);
      }
      obraGrupo = grupo;
      const tudo = new THREE.Box3().setFromObject(base), tam = tudo.getSize(new THREE.Vector3());
      const foco = new THREE.Box3().setFromObject(grupo).getCenter(new THREE.Vector3()); // o meio da obra (no cavalete: o quadro)
      const h = tam.y, raio = Math.max(tam.x, tam.y, tam.z), raioObra = q ? Math.max(q.altura * 1.15, raio * 0.55) : raio;
      // holofote no alto, à frente da obra, apontado para o meio dela
      holofote.position.set(Math.sin(giro + 0.4) * raio * 1.5, h + raio * 1.6, Math.cos(giro + 0.4) * raio * 1.5);
      holofote.target.position.copy(foco);
      holofote.distance = raio * 8;
      holofote.intensity = 40 * raio * raio;
      contra.position.set(-Math.sin(giro) * raio * 1.5, h, -Math.cos(giro) * raio * 1.5);
      ctl.target.copy(foco);
      // vista de três quartos: como quem anda pelo corredor e olha a obra na parede
      const ang = grande ? 0 : 0.6; // aberta: de frente
      cam.position.set(foco.x + Math.sin(giro + ang) * raioObra * 2.2, q ? foco.y : h * 0.65, foco.z + Math.cos(giro + ang) * raioObra * 2.2);
      ctl.minDistance = raio * 0.05; ctl.maxDistance = raio * 12;
      ctl.update();
      setEstado("pronto");
    }).catch(() => setEstado("sem"));

    const ajustar = () => { const w = el.clientWidth, hh = el.clientHeight; r.setSize(w, hh, false); cam.aspect = w / Math.max(1, hh); cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar();
    // arrastar um número: segue o ponteiro sobre a obra e salva sozinho ao soltar
    const ray = new THREE.Raycaster(); let solto: [number, number, number] | null = null;
    const narrasta = (e: PointerEvent) => {
      const i = arrasta.current; if (i === null || !obraGrupo) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const hit = ray.intersectObject(obraGrupo, true)[0]; if (!hit) return;
      const l = obraGrupo.worldToLocal(hit.point.clone()); solto = [l.x, l.y, l.z];
      const nn = nums.current[i]; if (nn) nn.p = solto;
    };
    const nsolta = () => { const i = arrasta.current; if (i === null) return; arrasta.current = null; ctl.enabled = grande; const nn = nums.current[i]; if (solto && nn) moverCb.current?.(nn.n, solto); solto = null; };
    window.addEventListener("pointermove", narrasta); window.addEventListener("pointerup", nsolta);
    const v = new THREE.Vector3();
    const girar = () => {
      quadro = requestAnimationFrame(girar); ctl.update(); r.render(cena, cam);
      // números presos na peça: acompanham a câmera; o quadro (caixa) de cada um ao lado (só na obra aberta)
      const w = el.clientWidth, hh = el.clientHeight;
      nums.current.forEach((nn, i) => {
        const d = rotulos.current[i]; if (!d) return;
        if (!obraGrupo) { d.style.display = "none"; return; }
        v.set(...nn.p); obraGrupo.localToWorld(v); v.project(cam);
        d.style.display = v.z < 1 ? "block" : "none";
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * hh;
        d.style.transform = `translate(${x}px, ${y}px)`;
        const c = d.lastElementChild as HTMLElement | null;
        if (grande && c && c !== d.firstElementChild) { const dir = x < w - 420; c.style.left = dir ? "14px" : ""; c.style.right = dir ? "" : "14px"; c.style.top = `${Math.min(-12, hh - y - c.offsetHeight - 8)}px`; }
      });
    };
    girar();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); ctl.dispose(); r.dispose(); r.domElement.remove(); window.removeEventListener("pointermove", narrasta); window.removeEventListener("pointerup", nsolta); };
  }, [galeria, obra, grande]);

  return (
    <div ref={caixa} className={`relative w-full overflow-hidden rounded-md bg-[#0d0c0b] ${grande ? "" : "cursor-zoom-in"}`} style={style}
      onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => { if (grande) e.stopPropagation(); }}
      onClick={() => { if (!grande) onAmpliar(); }} title={grande ? "Arraste para girar · roda para zoom" : "Clique para abrir a obra"}>
      {estado !== "pronto" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12px] text-white/60">
          {estado === "carregando" ? "Carregando a obra…" : "Obra em 3D indisponível"}
        </div>
      )}
      {numeros.map((nn, i) => (
        <div key={nn.n} ref={(d) => { rotulos.current[i] = d; }} className="group absolute left-0 top-0 z-10" style={{ display: "none" }}>
          <div data-fio-num={!grande && chave ? `${chave}|${nn.n}` : undefined} title={grande ? "Arraste para mudar o número de lugar na obra" : undefined}
            onPointerDown={grande ? (e) => { e.stopPropagation(); e.preventDefault(); arrasta.current = i; } : undefined}
            className={`absolute -left-[9px] -top-[9px] grid h-[18px] w-[18px] place-items-center rounded-full border border-white/80 text-[10.5px] font-bold text-white shadow ${grande ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"}`}
            style={{ background: cor }}>{nn.n}</div>
          {grande && <QuadroDoNumero n={nn.n} cor={cor} texto={nn.texto ?? ""} tam={nn.tam ?? 14.5}
            onSalvar={(t) => onMudarNumero?.(nn.n, { texto: t })} onTam={(t) => onMudarNumero?.(nn.n, { tam: t })}
            onTirar={onTirarNumero && (() => { if (confirm(`Tirar o número ${nn.n} desta obra?`)) onTirarNumero(nn.n); })} />}
        </div>
      ))}
      <button onClick={(e) => { e.stopPropagation(); onAmpliar(); }} title={grande ? "Fechar" : "Ampliar"} className="absolute right-1.5 top-1.5 z-10 rounded bg-black/50 p-1 text-white/80 hover:text-white">
        {grande ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>
    </div>
  );
}

function isAncestral(a: THREE.Object3D, b: THREE.Object3D) {
  for (let p = b.parent; p; p = p.parent) if (p === a) return true;
  return false;
}

/** A obra aberta em tela cheia, de frente, com o texto dela ao lado. */
export function ObraTelaCheia({ galeria, obra, texto, onFechar, ...ex }: { galeria: string; obra: string; texto?: string; onFechar: () => void } & Extras) {
  return (
    <div className="fixed inset-0 z-[80] flex gap-4 bg-black/85 p-6" onPointerDown={(e) => e.stopPropagation()}>
      <div className="min-w-0 flex-1"><Cena galeria={galeria} obra={obra} style={{ height: "100%" }} onAmpliar={onFechar} grande {...ex} /></div>
      {texto && <div className="w-[340px] overflow-auto whitespace-pre-wrap rounded-md bg-[#fff8dc] p-4 text-[13.5px] leading-relaxed text-ink">{texto}</div>}
    </div>
  );
}

/** Nós da obra no .glb da galeria e o giro que leva a frente dela (lado oposto à placa) para +Z. */
export function pecasDaObra(g: GLTF, obra: string) {
  const pecas: THREE.Object3D[] = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => { if (new RegExp(`^sculpture\\.?${obra}(?!\\d)`).test(o.name) && !pecas.some((p) => isAncestral(p, o))) pecas.push(o); });
  const grupo = new THREE.Group();
  for (const p of pecas) { const c = p.clone(true); c.applyMatrix4(p.parent ? p.parent.matrixWorld : new THREE.Matrix4()); grupo.add(c); }
  const centro = new THREE.Box3().setFromObject(grupo).getCenter(new THREE.Vector3());
  const placa = g.scene.getObjectByName(`placa_obra_${obra}`);
  const frente = placa ? centro.clone().sub(new THREE.Box3().setFromObject(placa).getCenter(new THREE.Vector3())).setY(0) : new THREE.Vector3(0, 0, 1);
  if (frente.lengthSq() < 1e-6) frente.set(0, 0, 1);
  return { grupo, vazio: !pecas.length, giro: Math.atan2(frente.x, frente.z) };
}
