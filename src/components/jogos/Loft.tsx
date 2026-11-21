import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowLeft, Eye, Home } from "lucide-react";

/** Dentro do prédio: o loft da matéria, carregado só ao entrar. Visto como maquete (teto cortado) ou de dentro, na altura dos olhos. */
export default function Loft({ arquivo, nome, onSair }: { arquivo: string; nome: string; onSair: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [carga, setCarga] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");
  const [modo, setModo] = useState<"maquete" | "dentro">("maquete");
  const api = useRef<{ modo: (m: "maquete" | "dentro") => void } | null>(null);

  useEffect(() => {
    const el = caixa.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.localClippingEnabled = true;
    el.appendChild(renderer.domElement);
    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0x1b2421);
    const pm = new THREE.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    cena.add(new THREE.HemisphereLight(0xffffff, 0x6b6259, 1.0));
    const sol = new THREE.DirectionalLight(0xfff0dc, 0.6); sol.position.set(0.4, 1, 0.3); cena.add(sol);
    const cam = new THREE.PerspectiveCamera(55, 1, 0.05, 500);
    const ctl = new OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true;
    // o teto sai na maquete: corta tudo acima desta altura
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.4);
    let precisa = true, vivo = true;
    const desenhar = () => { precisa = true; };
    ctl.addEventListener("change", desenhar);
    const tam = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); desenhar(); };
    tam(); const ro = new ResizeObserver(tam); ro.observe(el);
    let caixaLoft = new THREE.Box3();

    const porModo = (m: "maquete" | "dentro") => {
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      if (m === "maquete") {
        renderer.clippingPlanes = [corte];
        const r = Math.max(s.x, s.z);
        ctl.target.set(c.x, caixaLoft.min.y + 0.8, c.z);
        cam.position.set(c.x + r * 0.2, caixaLoft.min.y + r * 0.6 + 1.5, c.z + r * 0.45);
        ctl.minDistance = 2; ctl.maxDistance = r * 2.5; ctl.maxPolarAngle = Math.PI * 0.45; ctl.enablePan = true;
      } else {
        renderer.clippingPlanes = [];
        // na altura dos olhos, no meio do loft, girando a cabeça (a câmera quase em cima do alvo)
        ctl.target.set(c.x, caixaLoft.min.y + 1.6, c.z);
        cam.position.set(c.x + 0.01, caixaLoft.min.y + 1.6, c.z + 0.01);
        ctl.minDistance = 0.01; ctl.maxDistance = 0.02; ctl.maxPolarAngle = Math.PI; ctl.enablePan = false;
      }
      ctl.update(); desenhar();
    };
    api.current = { modo: porModo };

    new GLTFLoader().loadAsync(`/lofts/${arquivo}.glb`, (e) => e.total && setCarga(e.loaded / e.total)).then((g) => {
      if (!vivo) return;
      g.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && "envMapIntensity" in m) m.envMapIntensity = 0.5; });
      cena.add(g.scene);
      caixaLoft = new THREE.Box3().setFromObject(g.scene);
      const alto = caixaLoft.max.y - caixaLoft.min.y;
      // apartamento de um andar: corta um pouco abaixo do teto; pé-direito alto ou dois andares: corta perto do topo
      corte.constant = caixaLoft.min.y + (alto < 3.6 ? Math.min(alto - 0.35, 2.4) : alto * 0.92);
      porModo("maquete");
      setPronto(true);
    }).catch((e) => setErro(String(e)));

    const laco = () => {
      if (!vivo) return;
      requestAnimationFrame(laco);
      if (ctl.update()) precisa = true;
      if (precisa) { precisa = false; renderer.render(cena, cam); }
    };
    laco();
    return () => {
      vivo = false; ro.disconnect(); ctl.dispose(); pm.dispose();
      cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { Object.values(x).forEach((v) => v instanceof THREE.Texture && v.dispose()); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [arquivo]);

  const trocar = (m: "maquete" | "dentro") => { setModo(m); api.current?.modo(m); };
  return (
    <div className="absolute inset-0 z-10 bg-[#1b2421]">
      <div ref={caixa} className="absolute inset-0" />
      {!pronto && !erro && (
        <div className="absolute inset-0 grid place-items-center text-[#eef3ee]">
          <div className="flex w-72 flex-col items-center gap-3">
            <p className="text-sm">Abrindo o loft de {nome}… {Math.round(carga * 100)}%</p>
            <div className="h-2 w-full overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553] transition-all" style={{ width: `${carga * 100}%` }} /></div>
          </div>
        </div>
      )}
      {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-red-300">Não consegui abrir o loft: {erro}</p>}
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <button onClick={onSair} className="flex items-center gap-2 rounded-xl bg-[#0f1f1a]/85 px-3 py-2 text-sm text-[#eef3ee] hover:bg-[#0f1f1a]"><ArrowLeft size={16} /> Voltar à cidade</button>
        <span className="rounded-xl bg-[#0f1f1a]/85 px-3 py-2 font-serif font-semibold text-[#f5d98f]">{nome}</span>
      </div>
      {pronto && (
        <div className="absolute right-4 top-4 flex gap-1 rounded-xl bg-[#0f1f1a]/85 p-1">
          <button onClick={() => trocar("maquete")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "maquete" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Home size={15} /> Maquete</button>
          <button onClick={() => trocar("dentro")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "dentro" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Eye size={15} /> De dentro</button>
        </div>
      )}
    </div>
  );
}
