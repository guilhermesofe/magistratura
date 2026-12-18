import { useEffect, useRef, useState } from "react";
import { useLembrado } from "../../lembrar";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Building2, DoorOpen, Minus, Plus, X } from "lucide-react";
import type { Material } from "./Arena";
import Loft from "./Loft";
import { galeriaPronta } from "../../palacio";

/** O ambiente do Prumo: uma cidade pronta, vista de cima; cada prédio é uma área e dentro dele fica o loft. */

interface Predio { id: number; x0: number; x1: number; z0: number; z1: number; h: number; area: number }
interface Destino { nome: string; tipo: "materia" | "area"; loft?: string }

// o loft de cada matéria (public/lofts/*.glb) ou a galeria (public/galerias/*.glb, um arquivo por andar)
const LOFT: Record<string, string> = {
  "Direito Constitucional": "galerias/constitucional-1", "Direito Civil": "galerias/civil-1", "Direito Penal": "penal", "Direito Empresarial": "empresarial",
  "Direitos Humanos": "direitos-humanos", "Formação Humanística": "formacao-humanistica", "Direito Tributário": "tributario",
  "Direito da Criança e do Adolescente": "eca", "Direito Eleitoral": "eleitoral", "Direito Previdenciário": "previdenciario",
  "Direito Econômico": "economico", "Direito Urbanístico": "urbanistico", "Direito Internacional": "internacional",
  "Direito Penal Militar": "penal-militar",
};

// as matérias de mais peso ficam nos prédios mais altos (a lista de prédios vem do mais alto para o mais baixo)
const DESTINOS: Destino[] = [
  ...[
    "Direito Constitucional", "Direito Civil", "Direito Processual Civil", "Direito Penal", "Direito Administrativo",
    "Direito Processual Penal", "Direito Empresarial", "Direitos Humanos", "Formação Humanística", "Direito Tributário",
    "Direito do Consumidor", "Direito da Criança e do Adolescente", "Direito Ambiental", "Direito Eleitoral",
    "Direito Previdenciário", "Direito Financeiro", "Direito Econômico", "Direito Urbanístico", "Direito Internacional",
    "Direito Penal Militar", "Direito Processual Penal Militar",
  ].map((nome) => ({ nome, tipo: "materia" as const, loft: LOFT[nome] })),
  ...["Jogos", "Cronograma", "Revisão", "Jurisprudência", "ENAM"].map((nome) => ({ nome, tipo: "area" as const, loft: undefined as string | undefined })),
];

/** Faixa com o nome da matéria, flutuando sobre o prédio (sempre de frente para a câmera). */
function faixa(texto: string) {
  // plaquinha discreta: texto claro sobre fundo escuro translúcido, filete dourado embaixo; tamanho fixo na tela
  const dpr = 2, fonte = `500 ${13 * dpr}px Georgia, serif`;
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d")!;
  ctx.font = fonte;
  const w = Math.ceil(ctx.measureText(texto).width) + 16 * dpr, h = 22 * dpr;
  cv.width = w; cv.height = h;
  ctx.fillStyle = "rgba(15,31,26,0.72)"; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 5 * dpr); ctx.fill();
  ctx.fillStyle = "#e2b553"; ctx.fillRect(8 * dpr, h - 3 * dpr, w - 16 * dpr, 1 * dpr);
  ctx.font = fonte; ctx.fillStyle = "#f3ead2"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(texto, w / 2, h / 2 - 1);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
  const alto = 0.028; sp.scale.set(alto * (w / h), alto, 1); sp.renderOrder = 5;
  return sp;
}

export default function Cidade({ m }: { m: Material; onFim?: (e: number, xp: number) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [carga, setCarga] = useState(0);
  const [pronta, setPronta] = useState(false);
  const [erro, setErro] = useState("");
  const [sobre, setSobre] = useState<{ nome: string; x: number; y: number } | null>(null);
  const [escolhido, setEscolhido] = useState<{ predio: Predio; destino: Destino | null } | null>(null);
  const api = useRef<{ voltar: () => void; zoom: (fator: number) => void } | null>(null);
  const [dentro, setDentro] = useLembrado<Destino | null>("cidade.dentro", null);

  useEffect(() => {
    const el = caixa.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0xa9cbe6);
    cena.fog = new THREE.Fog(0xa9cbe6, 500, 1400);
    const pm = new THREE.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    // luz suave e quase uniforme: os prédios não ficam com um lado escuro, só um leve volume
    cena.add(new THREE.HemisphereLight(0xffffff, 0x8a8f80, 1.1));
    const sol = new THREE.DirectionalLight(0xfff4e0, 0.55); sol.position.set(0.6, 1, 0.4); cena.add(sol);
    const cam = new THREE.PerspectiveCamera(42, 1, 1, 3000);
    const ctl = new OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * 0.42; ctl.minDistance = 25; ctl.maxDistance = 1000; ctl.zoomSpeed = 1.3; ctl.screenSpacePanning = false;

    let precisa = true, vivo = true, voo: { a: THREE.Vector3; b: THREE.Vector3; ca: THREE.Vector3; cb: THREE.Vector3; t0: number } | null = null;
    const desenhar = () => { precisa = true; };
    ctl.addEventListener("change", desenhar);
    const tam = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); desenhar(); };
    tam(); const ro = new ResizeObserver(tam); ro.observe(el);

    // caixas invisíveis dos prédios (o clique e o destaque usam elas, não a malha pesada da cidade)
    const alvos: THREE.Mesh[] = [];
    const realce = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.28, depthWrite: false }));
    const contorno = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffc23a }));
    realce.add(contorno); realce.visible = false; realce.renderOrder = 2; cena.add(realce);
    let inicio = { alvo: new THREE.Vector3(), cam: new THREE.Vector3() };

    function voar(alvo: THREE.Vector3, camPara: THREE.Vector3) { voo = { a: ctl.target.clone(), b: alvo, ca: cam.position.clone(), cb: camPara, t0: performance.now() }; }
    // Zoom pelos botões + e −: aproxima/afasta a câmera do ponto que está olhando, dentro dos limites.
    const zoom = (fator: number) => {
      const v = cam.position.clone().sub(ctl.target);
      const d = THREE.MathUtils.clamp(v.length() * fator, ctl.minDistance, ctl.maxDistance);
      voar(ctl.target.clone(), ctl.target.clone().add(v.setLength(d)));
    };
    api.current = { voltar: () => voar(inicio.alvo.clone(), inicio.cam.clone()), zoom };

    const carregar = async () => {
      const [lista, gltf] = await Promise.all([
        fetch("/modelos/cidade/predios.json").then((r) => r.json()) as Promise<{ chao: number; predios: Predio[] }>,
        new GLTFLoader().loadAsync("/modelos/cidade/cidade.glb", (e) => e.total && setCarga(e.loaded / e.total)),
      ]);
      if (!vivo) return;
      gltf.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && "envMapIntensity" in m) m.envMapIntensity = 0.6; });
      cena.add(gltf.scene);
      for (const p of lista.predios) {
        const w = p.x1 - p.x0, d = p.z1 - p.z0;
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, p.h, d), new THREE.MeshBasicMaterial({ visible: false }));
        b.position.set((p.x0 + p.x1) / 2, lista.chao + p.h / 2, (p.z0 + p.z1) / 2);
        b.userData = { predio: p, destino: DESTINOS[p.id] ?? null };
        cena.add(b); alvos.push(b);
        const dest = b.userData.destino as Destino | null;
        if (dest) { const f = faixa(dest.nome.replace(/^Direito (d[aoe]s? )?/, "").replace(/^Processual /, "Proc. ")); f.position.set(b.position.x, lista.chao + p.h + 5, b.position.z); cena.add(f); }
      }
      const bb = new THREE.Box3().setFromObject(gltf.scene), s = bb.getSize(new THREE.Vector3());
      // Enquadra todos os prédios: distância que faz caber o conjunto na tela, com uma folga pequena
      const pb = new THREE.Box3();
      for (const p of lista.predios) { pb.expandByPoint(new THREE.Vector3(p.x0, lista.chao, p.z0)); pb.expandByPoint(new THREE.Vector3(p.x1, lista.chao + p.h, p.z1)); }
      const caixa = pb.isEmpty() ? bb : pb;
      const centro = caixa.getCenter(new THREE.Vector3()), raioP = caixa.getSize(new THREE.Vector3()).length() / 2;
      const el = renderer.domElement, aspecto = el.clientWidth && el.clientHeight ? el.clientWidth / el.clientHeight : 16 / 9;
      const meioV = THREE.MathUtils.degToRad(cam.fov / 2), meioH = Math.atan(Math.tan(meioV) * aspecto);
      const dist = THREE.MathUtils.clamp((raioP * 1.08) / Math.sin(Math.min(meioV, meioH)), ctl.minDistance, ctl.maxDistance);
      inicio = { alvo: centro.clone().setY(lista.chao), cam: centro.clone().setY(lista.chao).add(new THREE.Vector3(s.x * 0.45, Math.max(s.x, s.z) * 0.55, s.z * 0.9).setLength(dist)) };
      ctl.target.copy(inicio.alvo); cam.position.copy(inicio.cam); ctl.update();
      if (import.meta.env.DEV) Object.assign(window, { __cidade: { cena, cam, alvos, ctl, renderer } });
      setPronta(true); desenhar();
    };
    carregar().catch((e) => setErro(String(e)));

    const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
    const acerto = (ev: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pt, cam);
      return ray.intersectObjects(alvos, false)[0]?.object as THREE.Mesh | undefined;
    };
    const mostrar = (o?: THREE.Mesh) => {
      if (!o) { if (realce.visible) { realce.visible = false; desenhar(); } return; }
      const p = o.userData.predio as Predio;
      realce.visible = true; realce.position.copy(o.position); realce.scale.set(p.x1 - p.x0 + 1, p.h + 1, p.z1 - p.z0 + 1); desenhar();
    };
    let quadro = 0;
    const mover = (ev: PointerEvent) => {
      if (ev.buttons) return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const o = acerto(ev); mostrar(o);
        const r = el.getBoundingClientRect();
        setSobre(o ? { nome: (o.userData.destino as Destino | null)?.nome ?? `Prédio ${o.userData.predio.id + 1} · livre`, x: ev.clientX - r.left, y: ev.clientY - r.top } : null);
        renderer.domElement.style.cursor = o ? "pointer" : "";
      });
    };
    let baixo = { x: 0, y: 0 };
    const apertar = (ev: PointerEvent) => { baixo = { x: ev.clientX, y: ev.clientY }; };
    const soltar = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - baixo.x, ev.clientY - baixo.y) > 5) return; // foi arrasto, não clique
      const o = acerto(ev);
      if (!o) return;
      const p = o.userData.predio as Predio;
      const alvo = o.position.clone(), lado = Math.max(p.x1 - p.x0, p.z1 - p.z0, p.h * 0.6);
      const dir = cam.position.clone().sub(ctl.target).setY(0).normalize();
      voar(alvo, alvo.clone().add(dir.multiplyScalar(lado * 1.6 + 40)).setY(o.position.y + p.h * 0.35 + 30));
      setEscolhido({ predio: p, destino: o.userData.destino });
    };
    renderer.domElement.addEventListener("pointermove", mover);
    renderer.domElement.addEventListener("pointerdown", apertar);
    renderer.domElement.addEventListener("pointerup", soltar);
    renderer.domElement.addEventListener("pointerleave", () => { mostrar(); setSobre(null); });

    // desenha só quando algo muda (a cidade é pesada; parada, não gasta a placa de vídeo)
    const laco = () => {
      if (!vivo) return;
      requestAnimationFrame(laco);
      if (voo) {
        const t = Math.min(1, (performance.now() - voo.t0) / 900), e = t * t * (3 - 2 * t);
        ctl.target.lerpVectors(voo.a, voo.b, e); cam.position.lerpVectors(voo.ca, voo.cb, e);
        if (t >= 1) voo = null;
        precisa = true;
      }
      if (ctl.update()) precisa = true;
      if (precisa) { precisa = false; renderer.render(cena, cam); }
    };
    laco();
    return () => {
      vivo = false; ro.disconnect(); ctl.dispose(); pm.dispose();
      cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { Object.values(x).forEach((v) => v instanceof THREE.Texture && v.dispose()); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="relative h-[72vh] min-h-[480px] w-full overflow-hidden rounded-2xl bg-[#a9cbe6]">
      <div ref={caixa} className="absolute inset-0" />
      {!pronta && !erro && (
        <div className="absolute inset-0 grid place-items-center bg-[#0f1f1a]/80 text-[#eef3ee]">
          <div className="flex w-72 flex-col items-center gap-3">
            <Building2 size={36} className="text-[#e2b553]" />
            <p className="text-sm">Construindo a cidade… {Math.round(carga * 100)}%</p>
            <div className="h-2 w-full overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553] transition-all" style={{ width: `${carga * 100}%` }} /></div>
          </div>
        </div>
      )}
      {dentro?.loft && <Loft arquivo={dentro.loft} nome={dentro.nome} m={m} onSair={() => setDentro(null)} />}
      {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-red-900">Não consegui abrir a cidade: {erro}</p>}
      {pronta && sobre && !escolhido && (
        <div className="pointer-events-none absolute rounded-lg bg-[#0f1f1a]/85 px-3 py-1.5 text-sm text-[#f5d98f]" style={{ left: sobre.x + 14, top: sobre.y + 10 }}>{sobre.nome}</div>
      )}
      {pronta && (
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl bg-[#0f1f1a]/80 px-3 py-2 text-[#eef3ee]">
          <Building2 size={18} className="text-[#e2b553]" /><span className="font-serif font-semibold">Cidade da Magistratura</span>
        </div>
      )}
      {pronta && (
        <div className="absolute right-4 top-4 flex flex-col overflow-hidden rounded-xl bg-[#0f1f1a]/80 text-[#eef3ee]">
          <button title="Aproximar (ou role o mouse)" onClick={() => api.current?.zoom(0.7)} className="p-2.5 hover:bg-white/10"><Plus size={18} /></button>
          <button title="Afastar" onClick={() => api.current?.zoom(1.4)} className="border-t border-white/15 p-2.5 hover:bg-white/10"><Minus size={18} /></button>
        </div>
      )}
      {escolhido && (
        <div className="absolute bottom-4 left-1/2 flex w-[min(92%,420px)] -translate-x-1/2 flex-col gap-3 rounded-2xl bg-[#0f1f1a]/90 p-4 text-[#eef3ee]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#e2b553]">{escolhido.destino?.tipo === "area" ? "Área do app" : escolhido.destino ? "Matéria" : "Prédio livre"}</p>
              <p className="font-serif text-lg font-semibold">{escolhido.destino?.nome ?? `Prédio ${escolhido.predio.id + 1}`}</p>
              <p className="text-xs text-white/60">{Math.round(escolhido.predio.h)} m de altura</p>
            </div>
            <button aria-label="Fechar" onClick={() => { setEscolhido(null); api.current?.voltar(); }} className="rounded p-1 hover:bg-white/10"><X size={18} /></button>
          </div>
          <button disabled={!galeriaPronta(escolhido.destino?.loft)} onClick={() => setDentro(escolhido.destino)} className="flex items-center justify-center gap-2 rounded-xl bg-[#e2b553] px-4 py-2 font-semibold text-[#0f1f1a] disabled:opacity-50">
            <DoorOpen size={18} /> {galeriaPronta(escolhido.destino?.loft) ? "Entrar na galeria" : "Em construção"}
          </button>
        </div>
      )}
    </div>
  );
}
