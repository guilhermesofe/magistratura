import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowLeft, Eye, Home } from "lucide-react";

// altura do corte da maquete (acima do piso mais baixo) para lofts em que o padrão deixa o telhado
const CORTE: Record<string, number> = { "formacao-humanistica": 4.4 };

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
    renderer.setPixelRatio(Math.min(2.5, window.devicePixelRatio));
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

    // --- caminhar: os pés em "pe", os olhos a "olho" metros do piso; arrastar olha, setas/WASD andam, clique no chão vai até lá
    let andando = false, yaw = 0, pitch = 0, olho = 1.6, agachado = false;
    let sentado: THREE.Vector3 | null = null; // o assento onde está sentado (cadeira, sofá, banco, cama...)
    const pe = new THREE.Vector3(), teclas = new Set<string>();
    let destino: THREE.Vector3 | null = null;
    const malhas: THREE.Object3D[] = [];
    const rc = new THREE.Raycaster();
    const BAIXO = new THREE.Vector3(0, -1, 0), CIMA = new THREE.Vector3(0, 1, 0);
    const horizontal = (h: THREE.Intersection) => !h.face || Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > 0.5;
    const piso = (x: number, z: number, deY: number) => {
      rc.set(new THREE.Vector3(x, deY, z), BAIXO); rc.far = 50;
      return rc.intersectObjects(malhas, false).find(horizontal);
    };
    const teto = (x: number, y: number, z: number) => { rc.set(new THREE.Vector3(x, y, z), CIMA); rc.far = 30; return rc.intersectObjects(malhas, false)[0]; };
    // vidro (transparente) e porta aberta não bloqueiam o caminho
    const ehVidro = (o: THREE.Object3D) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      return !!m && ((m.transparent && m.opacity < 0.75) || (m.transmission ?? 0) > 0.3);
    };
    const bate = (de: THREE.Vector3, dir: THREE.Vector3, dist: number) => {
      for (const h of [0.45, 1.1]) {
        rc.set(de.clone().setY(de.y + h), dir); rc.far = dist + 0.3;
        if (rc.intersectObjects(malhas, false).some((q) => !ehVidro(q.object))) return true;
      }
      return false;
    };
    const ajustarOlho = () => {
      const t = teto(pe.x, pe.y + 0.3, pe.z);
      const livre = t ? t.distance + 0.3 : caixaLoft.max.y - pe.y;
      olho = Math.max(0.9, Math.min(1.6, livre * 0.62));
    };
    // ponto de partida: perto do centro, num piso coberto (com teto em cima) e o mais baixo possível
    // um piso de verdade: superfície virada para cima, com pelo menos 1,9 m livre em cima (não tampo de mesa nem cama)
    const pisoLivre = (x: number, z: number) => {
      let deY = caixaLoft.max.y + 1;
      for (let n = 0; n < 8; n++) {
        rc.set(new THREE.Vector3(x, deY, z), BAIXO); rc.far = 60;
        const h = rc.intersectObjects(malhas, false).find((q) => q.face && q.face.normal.clone().transformDirection(q.object.matrixWorld).y > 0.5);
        if (!h) return null;
        rc.set(h.point.clone().setY(h.point.y + 0.05), CIMA); rc.far = 1.9;
        if (!rc.intersectObjects(malhas, false).length) return h.point.y;
        deY = h.point.y - 0.05;
      }
      return null;
    };
    // ponto de partida: no nível de piso mais comum, onde há mais espaço livre em volta (o meio do maior cômodo)
    const partida = () => {
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      const cand: THREE.Vector3[] = [];
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const x = c.x + (i / 7) * s.x * 0.47, z = c.z + (j / 7) * s.z * 0.47, y = pisoLivre(x, z);
        if (y !== null) cand.push(new THREE.Vector3(x, y, z));
      }
      const conta = new Map<number, number>();
      for (const q of cand) { const k = Math.round(q.y * 5); conta.set(k, (conta.get(k) ?? 0) + 1); }
      const nivel = [...conta.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? 0;
      let melhor: THREE.Vector3 | null = null, nota = -1;
      for (const q of cand) {
        if (Math.abs(Math.round(q.y * 5) - nivel) > 1) continue;
        let soma = 0;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2; rc.set(q.clone().setY(q.y + 1.2), new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang))); rc.far = 5;
          soma += rc.intersectObjects(malhas, false)[0]?.distance ?? 5;
        }
        if (soma > nota) { nota = soma; melhor = q; }
      }
      pe.copy(melhor ?? new THREE.Vector3(c.x, caixaLoft.min.y, c.z));
      ajustarOlho();
      // olha para o lado mais aberto (o mais longe até a primeira parede)
      let longe = -1;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, dir = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
        rc.set(pe.clone().setY(pe.y + olho), dir); rc.far = 60;
        const d = rc.intersectObjects(malhas, false)[0]?.distance ?? 60;
        if (d > longe) { longe = d; yaw = a; }
      }
    };
    const porCamera = () => {
      if (sentado) cam.position.set(sentado.x, sentado.y + 0.75, sentado.z);
      else cam.position.set(pe.x, pe.y + (agachado ? Math.min(olho, 1.0) : olho), pe.z);
      cam.rotation.set(pitch, yaw, 0, "YXZ"); desenhar();
    };
    const mover = (dir: THREE.Vector3, dist: number) => {
      // tenta reto; se bater, desliza ao longo dos eixos
      for (const d of [dir, new THREE.Vector3(dir.x, 0, 0), new THREE.Vector3(0, 0, dir.z)]) {
        if (d.lengthSq() < 1e-4) continue;
        const u = d.clone().normalize(), passo = dist * d.length();
        if (bate(pe, u, passo)) continue;
        const novo = pe.clone().addScaledVector(u, passo);
        const h = piso(novo.x, novo.z, pe.y + 0.5);
        if (!h || pe.y - h.point.y > 0.6) continue; // sem chão (vão) ou degrau grande para baixo
        novo.y = h.point.y; pe.copy(novo); ajustarOlho(); return true;
      }
      return false;
    };

    const porModo = (m: "maquete" | "dentro") => {
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      andando = m === "dentro"; ctl.enabled = !andando; destino = null;
      if (m === "maquete") {
        renderer.clippingPlanes = [corte];
        const r = Math.max(s.x, s.z);
        ctl.target.set(c.x, caixaLoft.min.y + 0.8, c.z);
        cam.position.set(c.x + r * 0.2, caixaLoft.min.y + r * 0.6 + 1.5, c.z + r * 0.45);
        ctl.minDistance = 2; ctl.maxDistance = r * 2.5; ctl.maxPolarAngle = Math.PI * 0.45; ctl.enablePan = true;
        ctl.update();
      } else {
        renderer.clippingPlanes = [];
        if (pe.lengthSq() === 0) partida();
        pitch = 0; porCamera();
      }
      desenhar();
    };
    const tela = renderer.domElement;
    let baixo: { x: number; y: number } | null = null, arrastou = false;
    tela.addEventListener("pointerdown", (e) => { if (!andando) return; baixo = { x: e.clientX, y: e.clientY }; arrastou = false; });
    tela.addEventListener("pointermove", (e) => {
      if (!andando || !baixo || !e.buttons) return;
      const dx = e.clientX - baixo.x, dy = e.clientY - baixo.y; if (Math.hypot(dx, dy) > 4) arrastou = true;
      yaw -= dx * 0.004; pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * 0.004)); baixo = { x: e.clientX, y: e.clientY }; porCamera();
    });
    tela.addEventListener("pointerup", (e) => {
      if (!andando) return;
      if (baixo && !arrastou) {
        const r = tela.getBoundingClientRect();
        rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); rc.far = 60;
        const h = rc.intersectObjects(malhas, false)[0];
        // porta: abre/fecha girando na dobradiça (o objeto "porta_N" tem a origem na dobradiça)
        let pc: THREE.Object3D | null = h ? h.object : null;
        while (pc && !/^portacorrer_/.test(pc.name)) pc = pc.parent;
        const vidro = h && !pc && ehVidro(h.object) ? h.object : null;
        const correr = pc ?? (vidro && (() => { const t = new THREE.Box3().setFromObject(vidro).getSize(new THREE.Vector3()); return t.y > 1.6 && Math.max(t.x, t.z) > 0.5 && Math.max(t.x, t.z) < 2.2 && Math.min(t.x, t.z) < 0.12; })() ? vidro : null);
        if (h && correr && h.distance < 4) {
          const u = correr.userData as { base?: THREE.Vector3; aberta?: boolean; mover?: THREE.Vector3; alvoP?: THREE.Vector3 };
          if (!u.base) {
            u.base = correr.position.clone();
            const t = new THREE.Box3().setFromObject(correr).getSize(new THREE.Vector3());
            // desliza ao longo do comprimento, quase a largura toda (no espaço do pai)
            const dirMundo = t.x >= t.z ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
            const pai = correr.parent!; const q = pai.getWorldQuaternion(new THREE.Quaternion()).invert();
            const esc = pai.getWorldScale(new THREE.Vector3());
            u.mover = dirMundo.applyQuaternion(q).multiplyScalar((Math.max(t.x, t.z) * 0.92) / Math.max(1e-6, esc.x));
          }
          u.aberta = !u.aberta; u.alvoP = u.aberta ? u.base.clone().add(u.mover!) : u.base.clone();
          (u as { t0?: number }).t0 = undefined; deslizando.add(correr); baixo = null; return;
        }
        let pt: THREE.Object3D | null = h ? h.object : null;
        while (pt && !/^porta_/.test(pt.name)) pt = pt.parent;
        if (h && pt && h.distance < 3.5) {
          const u = pt.userData as { base?: number; aberta?: boolean; alvo?: number };
          if (u.base === undefined) u.base = pt.rotation.y;
          if (u.aberta) { u.alvo = u.base; u.aberta = false; }
          else {
            // gira para o lado de lá (longe de quem abre)
            const dob = pt.getWorldPosition(new THREE.Vector3()), meio = new THREE.Box3().setFromObject(pt).getCenter(new THREE.Vector3());
            const d = meio.sub(dob).setY(0), q = pe.clone().sub(dob).setY(0);
            const lado = Math.sign(d.x * q.z - d.z * q.x) || 1;
            u.alvo = u.base + lado * Math.PI / 2; u.aberta = true;
          }
          (u as { t0?: number }).t0 = undefined; portasAnimando.add(pt); baixo = null; return;
        }
        if (h) {
          const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : CIMA;
          const altura = h.point.y - pe.y, perto = h.point.clone().sub(pe).setY(0).length();
          // assento: superfície de cima, na altura de sentar (0,3 a 0,7 m do chão) e ao alcance
          if (n.y > 0.7 && altura > 0.3 && altura < 0.7 && perto < 3.5) { sentado = h.point.clone(); destino = null; porCamera(); }
          else if (!sentado) destino = h.point.clone();
        }
      }
      baixo = null;
    });
    const tecla = (e: KeyboardEvent, on: boolean) => {
      if (!andando) return;
      const k = e.key.toLowerCase();
      if (on && (k === "c" || k === "control")) { e.preventDefault(); agachado = !agachado; porCamera(); return; }
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
        if (on) { teclas.add(k); destino = null; if (sentado && !k.startsWith("arrowl") && !k.startsWith("arrowr")) { sentado = null; porCamera(); } } else teclas.delete(k);
      }
    };
    const kd = (e: KeyboardEvent) => tecla(e, true), ku = (e: KeyboardEvent) => tecla(e, false);
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    const portasAnimando = new Set<THREE.Object3D>();
    const deslizando = new Set<THREE.Object3D>();
    let ultimo = performance.now();
    const passo = () => {
      const agora = performance.now(), dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
      // porta abrindo/fechando: 0,9 s, acelera e freia suave (como uma porta de verdade)
      for (const pt of portasAnimando) {
        const u = pt.userData as { alvo: number; de?: number; t0?: number };
        if (u.t0 === undefined) { u.t0 = agora; u.de = pt.rotation.y; }
        const t = Math.min(1, (agora - u.t0) / 900), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pt.rotation.y = u.de! + (u.alvo - u.de!) * e;
        if (t >= 1) { u.t0 = undefined; portasAnimando.delete(pt); }
        pt.updateMatrixWorld(true); desenhar();
      }
      for (const pc of deslizando) {
        const u = pc.userData as { alvoP: THREE.Vector3; deP?: THREE.Vector3; t0?: number };
        if (u.t0 === undefined) { u.t0 = agora; u.deP = pc.position.clone(); }
        const t = Math.min(1, (agora - u.t0) / 1000), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pc.position.lerpVectors(u.deP!, u.alvoP, e);
        if (t >= 1) { u.t0 = undefined; deslizando.delete(pc); }
        pc.updateMatrixWorld(true); desenhar();
      }
      if (!andando) return;
      const frente = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), lado = new THREE.Vector3(-frente.z, 0, frente.x);
      const v = new THREE.Vector3();
      if (teclas.has("w") || teclas.has("arrowup")) v.add(frente);
      if (teclas.has("s") || teclas.has("arrowdown")) v.sub(frente);
      if (teclas.has("d")) v.add(lado);
      if (teclas.has("a")) v.sub(lado);
      if (teclas.has("arrowleft")) { yaw += 1.8 * dt; porCamera(); }
      if (teclas.has("arrowright")) { yaw -= 1.8 * dt; porCamera(); }
      if (destino) {
        const d = destino.clone().sub(pe).setY(0);
        if (d.length() < 0.3) destino = null;
        else {
          // vira devagar para onde vai
          const alvoYaw = Math.atan2(-d.x, -d.z); let dif = alvoYaw - yaw; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); yaw += dif * Math.min(1, dt * 6);
          v.copy(d.normalize());
        }
      }
      if (v.lengthSq() > 0 && !sentado) {
        if (!mover(v.normalize(), 1.5 * dt)) destino = null;
        porCamera();
      }
    };
    api.current = { modo: porModo };

    new GLTFLoader().loadAsync(`/lofts/${arquivo}.glb`, (e) => e.total && setCarga(e.loaded / e.total)).then((g) => {
      if (!vivo) return;
      // qualidade máxima: filtragem anisotrópica no máximo da placa em todas as texturas (nítidas vistas de lado)
      const aniso = renderer.capabilities.getMaxAnisotropy();
      g.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!m) return;
        if ("envMapIntensity" in m) m.envMapIntensity = 0.5;
        for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap, m.emissiveMap]) if (t) { t.anisotropy = aniso; t.needsUpdate = true; }
      });
      cena.add(g.scene);
      // céu panorâmico e cenário gigante (esferas de 100 m, prédios em volta) ficam fora da conta do loft
      caixaLoft = new THREE.Box3();
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const b = new THREE.Box3().setFromObject(o), t = b.getSize(new THREE.Vector3());
        if (Math.max(t.x, t.y, t.z) > 60) return;
        malhas.push(o); caixaLoft.union(b);
      });
      if (caixaLoft.isEmpty()) caixaLoft.setFromObject(g.scene);
      const alto = caixaLoft.max.y - caixaLoft.min.y;
      // apartamento de um andar: corta um pouco abaixo do teto; pé-direito alto ou dois andares: corta perto do topo
      corte.constant = caixaLoft.min.y + (CORTE[arquivo] ?? (alto < 3.6 ? Math.min(alto - 0.35, 2.4) : alto * 0.92));
      porModo("maquete");
      if (import.meta.env.DEV) Object.assign(window, { __loft: { cam, pe, malhas, porModo, desenhar, corte, ctl, setYaw: (y: number) => { yaw = y; porCamera(); } } });
      setPronto(true);
    }).catch((e) => setErro(String(e)));

    const laco = () => {
      if (!vivo) return;
      requestAnimationFrame(laco);
      passo();
      if (ctl.enabled && ctl.update()) precisa = true;
      if (precisa) { precisa = false; renderer.render(cena, cam); }
    };
    laco();
    return () => {
      vivo = false; window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); ro.disconnect(); ctl.dispose(); pm.dispose();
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
          <button onClick={() => trocar("dentro")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "dentro" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Eye size={15} /> Caminhar</button>
        </div>
      )}
    </div>
  );
}
