// Uma obra do palácio sozinha, em 3D, num cenário escuro com luz de holofote (o holofote não aparece).
// O GLTFLoader tira os pontos dos nomes ("sculpture.100" vira "sculpture100").
// Arrastar gira em volta da obra; a roda (ou pinça) dá zoom. A obra sai do próprio .glb da galeria (nós "sculpture.<obra>…").
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Maximize2, Minimize2, Plus } from "lucide-react";

export interface NumeroNaObra { n: number; p: [number, number, number]; texto?: string }
interface Extras { numeros?: NumeroNaObra[]; cor?: string; chave?: string; onNovoNumero?: (p: [number, number, number]) => void }

const cache = new Map<string, Promise<GLTF>>();
export const carregar = (galeria: string) => {
  if (!cache.has(galeria)) cache.set(galeria, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/${galeria}.glb`));
  return cache.get(galeria)!;
};

export default function ObraEm3D({ galeria, obra, altura = 230, ...ex }: { galeria: string; obra: string; altura?: number } & Extras) {
  const [grande, setGrande] = useState(false);
  const novo = ex.onNovoNumero ? (p: [number, number, number]) => { setGrande(false); ex.onNovoNumero!(p); } : undefined;
  return (
    <>
      <Cena galeria={galeria} obra={obra} style={{ height: altura }} onAmpliar={() => setGrande(true)} grande={false} {...ex} />
      {grande && (
        <div className="fixed inset-0 z-[80] bg-black/80 p-6" onPointerDown={(e) => e.stopPropagation()}>
          <Cena galeria={galeria} obra={obra} style={{ height: "100%" }} onAmpliar={() => setGrande(false)} grande {...ex} onNovoNumero={novo} />
        </div>
      )}
    </>
  );
}

function Cena({ galeria, obra, style, onAmpliar, grande, numeros = [], cor = "#c0392b", chave, onNovoNumero }: { galeria: string; obra: string; style: React.CSSProperties; onAmpliar: () => void; grande: boolean } & Extras) {
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef(numeros); nums.current = numeros;
  const [pondo, setPondo] = useState(false);
  const pondoRef = useRef(false); pondoRef.current = pondo;
  const novoRef = useRef(onNovoNumero); novoRef.current = onNovoNumero;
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
    const ray = new THREE.Raycaster();
    let inicio: { x: number; y: number } | null = null;
    const baixo = (e: PointerEvent) => { inicio = { x: e.clientX, y: e.clientY }; };
    const cima = (e: PointerEvent) => {
      if (!pondoRef.current || !obraGrupo || !inicio || Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 5) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const hit = ray.intersectObject(obraGrupo, true)[0];
      if (!hit) return;
      const l = obraGrupo.worldToLocal(hit.point.clone());
      setPondo(false); novoRef.current?.([l.x, l.y, l.z]);
    };
    r.domElement.addEventListener("pointerdown", baixo); r.domElement.addEventListener("pointerup", cima);

    carregar(galeria).then((g) => {
      if (!vivo) return;
      const pecas: THREE.Object3D[] = [];
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => { if (new RegExp(`^sculpture\\.?${obra}(?!\\d)`).test(o.name) && !pecas.some((p) => o.parent && isAncestral(p, o))) pecas.push(o); });
      if (!pecas.length) { setEstado("sem"); return; }
      const grupo = new THREE.Group();
      for (const p of pecas) {
        const c = p.clone(true);
        c.applyMatrix4(p.parent ? p.parent.matrixWorld : new THREE.Matrix4());
        c.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; } });
        grupo.add(c);
      }
      // frente da obra: o lado oposto à placa (a placa fica na parede atrás da obra)
      const bb0 = new THREE.Box3().setFromObject(grupo).getCenter(new THREE.Vector3());
      const placa = g.scene.getObjectByName(`placa_obra_${obra}`);
      const frente = placa ? bb0.clone().sub(new THREE.Box3().setFromObject(placa).getCenter(new THREE.Vector3())).setY(0) : new THREE.Vector3(0, 0, 1);
      if (frente.lengthSq() < 1e-6) frente.set(0, 0, 1);
      const giro = Math.atan2(frente.x, frente.z);
      const bb = new THREE.Box3().setFromObject(grupo), tam = bb.getSize(new THREE.Vector3()), centro = bb.getCenter(new THREE.Vector3());
      grupo.position.set(-centro.x, -bb.min.y, -centro.z);
      cena.add(grupo); obraGrupo = grupo;
      const h = tam.y, raio = Math.max(tam.x, tam.y, tam.z);
      // holofote no alto, à frente da obra, apontado para o meio dela
      holofote.position.set(Math.sin(giro + 0.4) * raio * 1.5, h + raio * 1.6, Math.cos(giro + 0.4) * raio * 1.5);
      holofote.target.position.set(0, h * 0.55, 0);
      holofote.distance = raio * 8;
      holofote.intensity = 40 * raio * raio;
      contra.position.set(-Math.sin(giro) * raio * 1.5, h, -Math.cos(giro) * raio * 1.5);
      ctl.target.set(0, h * 0.5, 0);
      // vista de três quartos: como quem anda pelo corredor e olha a obra na parede
      const ang = grande ? 0 : 0.6; // aberta: de frente
      cam.position.set(Math.sin(giro + ang) * raio * 2.2, h * 0.65, Math.cos(giro + ang) * raio * 2.2);
      ctl.minDistance = raio * 0.05; ctl.maxDistance = raio * 12;
      ctl.update();
      setEstado("pronto");
    }).catch(() => setEstado("sem"));

    const ajustar = () => { const w = el.clientWidth, hh = el.clientHeight; r.setSize(w, hh, false); cam.aspect = w / Math.max(1, hh); cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar();
    const v = new THREE.Vector3();
    const girar = () => {
      quadro = requestAnimationFrame(girar); ctl.update(); r.render(cena, cam);
      // números presos na peça: acompanham a câmera
      const w = el.clientWidth, hh = el.clientHeight;
      nums.current.forEach((nn, i) => {
        const d = rotulos.current[i]; if (!d) return;
        if (!obraGrupo) { d.style.display = "none"; return; }
        v.set(...nn.p); obraGrupo.localToWorld(v); v.project(cam);
        d.style.display = v.z < 1 ? "grid" : "none";
        d.style.transform = `translate(${(v.x * 0.5 + 0.5) * w - 9}px, ${(-v.y * 0.5 + 0.5) * hh - 9}px)`;
      });
    };
    girar();
    return () => { r.domElement.removeEventListener("pointerdown", baixo); r.domElement.removeEventListener("pointerup", cima); vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); ctl.dispose(); r.dispose(); r.domElement.remove(); };
  }, [galeria, obra, grande]);

  return (
    <div ref={caixa} className={`relative w-full overflow-hidden rounded-md bg-[#0d0c0b] ${grande ? (pondo ? "cursor-crosshair" : "") : "cursor-zoom-in"}`} style={style}
      onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => { if (grande) e.stopPropagation(); }}
      onClick={() => { if (!grande) onAmpliar(); }} title={grande ? "Arraste para girar · roda para zoom" : "Clique para abrir a obra"}>
      {estado !== "pronto" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12px] text-white/60">
          {estado === "carregando" ? "Carregando a obra…" : "Obra em 3D indisponível"}
        </div>
      )}
      {numeros.map((nn, i) => (
        <div key={nn.n} ref={(d) => { rotulos.current[i] = d; }} data-fio-num={!grande && chave ? `${chave}|${nn.n}` : undefined}
          className="pointer-events-none absolute left-0 top-0 z-10 h-[18px] w-[18px] place-items-center rounded-full border border-white/80 text-[10.5px] font-bold text-white shadow"
          style={{ background: cor, display: "none" }}>{nn.n}</div>
      ))}
      {grande && onNovoNumero && (
        <button onClick={(e) => { e.stopPropagation(); setPondo((x) => !x); }}
          className={`absolute left-3 top-3 z-10 flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12.5px] ${pondo ? "bg-white text-black" : "bg-black/60 text-white/90 hover:text-white"}`}>
          <Plus size={13} /> {pondo ? "Clique no ponto da obra" : "Número"}
        </button>
      )}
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
