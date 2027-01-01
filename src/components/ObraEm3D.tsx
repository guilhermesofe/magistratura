// Uma obra do palácio sozinha, em 3D, num cenário escuro com luz de holofote (o holofote não aparece).
// O GLTFLoader tira os pontos dos nomes ("sculpture.100" vira "sculpture100").
// Arrastar gira em volta da obra; a roda (ou pinça) dá zoom. A obra sai do próprio .glb da galeria (nós "sculpture.<obra>…").
import { tomDoNumero } from "../obrasApostila";
import { perguntar } from "../perguntar";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Circle, Lasso, RectangleHorizontal, Maximize2, Minimize2 } from "lucide-react";
import { telaClara, montarCavalete, vestirQuadro } from "../molduras";
import { QuadroDoNumero } from "./QuadroDoNumero";
import { arrumarQuadros } from "../lugarDosQuadros";
import { Destaque } from "./Destaque";
import { caminhoFechado, contornosDe, formaPuxada, guardarContornos, pintarDestaque, prenderNaObra, resumirTraco, tracoValido, type Forma, type P2, type P3 } from "../contorno";
import { AdesivosNaObra, type CenaAdesivos } from "./AdesivosNaObra";
import { colarNaPeca, lugarDoAdesivo, type Adesivo } from "../adesivos";
import { CampoTitulo } from "./TituloDaObra";

export interface NumeroNaObra { n: number; p: [number, number, number]; /** outros pontos com o mesmo número */ mais?: [number, number, number][]; texto?: string; tam?: number; contorno?: [number, number, number][]; contornos?: [number, number, number][][] }
interface Extras {
  numeros?: NumeroNaObra[]; cor?: string; chave?: string;
  /** título que o usuário escreve (salva sozinho) */
  titulo?: string; onTitulo?: (t: string) => void;
  /** adesivos colados na obra (salvam sozinhos) */
  adesivos?: Adesivo[]; onAdesivos?: (l: Adesivo[]) => void;
  /** na obra aberta: mudar texto/tamanho, tirar e arrastar um número (tudo salva sozinho) */
  onMudarNumero?: (n: number, muda: { texto?: string; tam?: number; contorno?: [number, number, number][]; contornos?: [number, number, number][][] }) => void; onTirarNumero?: (n: number) => void; onMoverNumero?: (n: number, p: [number, number, number], i: number) => void; /** tira só um dos pontos do número */ onTirarPonto?: (n: number, i: number) => void;
}
/** Cada ponto de cada número vira uma bolinha; só a do 1º ponto (i = 0) tem o quadro. */
export const bolinhas = <T extends NumeroNaObra>(l: T[]) => l.flatMap((nn) => [nn.p, ...(nn.mais ?? [])].map((p, i) => ({ ...nn, p, i, muitos: !!nn.mais?.length })));

const cache = new Map<string, Promise<GLTF>>();
export const carregar = (galeria: string) => {
  if (!cache.has(galeria)) cache.set(galeria, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/${galeria}.glb`));
  return cache.get(galeria)!;
};

function Cena({ galeria, obra, style, onAmpliar, grande, numeros: numeros0 = [], cor = "#c0392b", chave, onMudarNumero, onTirarNumero, onMoverNumero, onTirarPonto, titulo, onTitulo, adesivos, onAdesivos }: { galeria: string; obra: string; style: React.CSSProperties; onAmpliar: () => void; grande: boolean } & Extras) {
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef<(HTMLDivElement | null)[]>([]);
  const numeros = bolinhas(numeros0), nums = useRef(numeros); nums.current = numeros;
  // mouse num dos outros pontos do mesmo número: quem abre é o quadro, que mora no primeiro ponto
  const avisarQuadro = (nn: { n: number; i: number }, ev: string) => { if (nn.i) rotulos.current[nums.current.findIndex((x) => x.n === nn.n && !x.i)]?.dispatchEvent(new PointerEvent(ev)); };
  const tirarPontoCb = useRef(onTirarPonto); tirarPontoCb.current = onTirarPonto;
  const arrasta = useRef<number | null>(null), desde = useRef<[number, number] | null>(null); // número sendo arrastado para outro ponto da obra
  const moverCb = useRef(onMoverNumero); moverCb.current = onMoverNumero;
  // destaque: o número sob o mouse (ou sendo escrito) clareia a parte contornada dele
  const svg = useRef<SVGSVGElement>(null), ativo = useRef<number | null>(null), corRef = useRef(cor); corRef.current = cor;
  const [tracando, setTracando] = useState<number | null>(null); // nº cujo contorno está sendo desenhado
  const parado = useRef(false); parado.current = tracando !== null; // durante o traço a imagem fica parada (nada de 3D por trás)
  const prender = useRef<(pts: P2[]) => P3[] | null>(() => null);
  const peca = useRef<THREE.Object3D | null>(null), cenaAd = useRef<CenaAdesivos | null>(null);
  const [colando, setColando] = useState(false); // painel de adesivos aberto: só os adesivos reagem ao mouse (as caixas somem, os números ficam apagados)
  useEffect(() => { if (colando) ativo.current = null; }, [colando]);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "sem">("carregando");
  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true }); r.domElement.style.background = "#000"; /* a borda macia das folhas grava transparência na tela: com a página clara atrás, viravam pontinhos brancos (31/12) */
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
      grupo.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = !/\/relevo-/.test(galeria) /* no relevo a sombra calculada pontilha */; } });
      if (/\/(afresco|poster)-/.test(galeria)) grupo.traverse((m) => { const ms = m as THREE.Mesh, mapa = ms.isMesh ? (ms.material as THREE.MeshStandardMaterial).map : null; if (mapa?.image && !(ms.material as THREE.Material).transparent /* a fita fica como é */) ms.material = telaClara(mapa); }); // afresco e pôster: sem moldura, com a cor da própria imagem
      // QUADRO: moldura escolhida pela pintura e, em pé no chão, um CAVALETE (o topo do quadro encosta na trava de cima)
      const q = await vestirQuadro(grupo).catch(() => null);
      if (!vivo) return;
      // a pintura com a cor da própria imagem, como na galeria: a luz quente do holofote deixava o céu azul creme
      if (q) grupo.traverse((m) => { const ms = m as THREE.Mesh, mapa = ms.isMesh && /tela$/.test(ms.name) ? (ms.material as THREE.MeshStandardMaterial).map : null; if (mapa?.image) ms.material = telaClara(mapa); });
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
      holofote.intensity = (/\/relevo-/.test(galeria) ? 14 /* a pedra já traz a luz da foto: com o holofote cheio ela estoura */ : q?.moldura === "sob-medida" ? 22 : 40) * raio * raio; // pintura clara e comprida: menos luz, para o branco não estourar
      contra.position.set(-Math.sin(giro) * raio * 1.5, h, -Math.cos(giro) * raio * 1.5);
      ctl.target.copy(foco);
      // vista de três quartos: como quem anda pelo corredor e olha a obra na parede
      const ang = grande ? 0 : 0.6; // aberta: de frente
      // quadro comprido em janela estreita: afasta até caber inteiro na largura
      const largura = new THREE.Box3().setFromObject(grupo).getSize(new THREE.Vector3()).x, longe = Math.max(raioObra * 2.2, q ? (largura * 1.06) / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * cam.aspect) : 0);
      cam.position.set(foco.x + Math.sin(giro + ang) * longe, q ? foco.y : h * 0.65, foco.z + Math.cos(giro + ang) * longe);
      ctl.minDistance = raio * 0.05; ctl.maxDistance = raio * 12;
      ctl.update();
      peca.current = grupo; // os adesivos entram depois das medidas: não mudam o enquadramento
      setEstado("pronto");
    }).catch(() => setEstado("sem"));

    const ajustar = () => { const w = el.clientWidth, hh = el.clientHeight; r.setSize(w, hh, false); cam.aspect = w / Math.max(1, hh); cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar();
    // arrastar um número: segue o ponteiro sobre a obra e salva sozinho ao soltar
    const ray = new THREE.Raycaster(); let solto: [number, number, number] | null = null;
    const narrasta = (e: PointerEvent) => {
      const i = arrasta.current; if (i === null || !obraGrupo) return;
      if (desde.current) { if (Math.hypot(e.clientX - desde.current[0], e.clientY - desde.current[1]) < 4) return; desde.current = null; }
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const hit = ray.intersectObject(obraGrupo, true)[0]; if (!hit) return;
      const l = obraGrupo.worldToLocal(hit.point.clone()); solto = [l.x, l.y, l.z];
      const nn = nums.current[i]; if (nn) nn.p = solto;
    };
    const nsolta = () => { const i = arrasta.current; if (i === null) return; arrasta.current = null; ctl.enabled = grande; const nn = nums.current[i]; if (solto && nn) moverCb.current?.(nn.n, solto, nn.i); solto = null; };
    window.addEventListener("pointermove", narrasta); window.addEventListener("pointerup", nsolta);
    const alturaPeca = () => new THREE.Box3().setFromObject(obraGrupo!).getSize(new THREE.Vector3());
    const naTela = (x: number, y: number) => { const b = r.domElement.getBoundingClientRect(); return new THREE.Vector2(((x - b.left) / b.width) * 2 - 1, -((y - b.top) / b.height) * 2 + 1); };
    cenaAd.current = {
      colar: (x, y, t, prop, minha) => { if (!obraGrupo) return null; let k = t; if (k === null) { const m = alturaPeca(); k = (minha ? 0.45 : prop > 1.5 ? 0.09 : 0.14) * Math.min(m.y, Math.max(m.x, m.z)); } const l = lugarDoAdesivo(naTela(x, y), cam, obraGrupo, k, prop); return l && { ...l, t: +k.toFixed(4) }; },
      meio: (id) => { const m = (obraGrupo?.userData.adesivos as Map<string, THREE.Mesh> | undefined)?.get(id); if (!m) return null; const c = m.getWorldPosition(new THREE.Vector3()).project(cam), b = r.domElement.getBoundingClientRect();
        return { x: b.left + (c.x * 0.5 + 0.5) * b.width, y: b.top + (-c.y * 0.5 + 0.5) * b.height, prop: (m.userData.prop as number) || 1 }; },
      achar: (x, y) => { if (!obraGrupo) return null; const q = new THREE.Raycaster(); q.setFromCamera(naTela(x, y), cam); // só vale se nada da peça estiver na frente
        const ms = [...((obraGrupo.userData.adesivos as Map<string, THREE.Mesh> | undefined)?.values() ?? [])].filter((m) => m.visible), hs = q.intersectObjects(ms, false); if (!hs.length) return null;
        const f = q.intersectObject(obraGrupo, true).find((z) => !z.object.userData.adesivo); const h = hs.filter((z) => !f || f.distance >= z.distance - 0.03).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0]; return h ? (h.object.userData.adesivo as string) : null; /* um sobre o outro: pega o de cima */ },
      tela: (id) => { const m = (obraGrupo?.userData.adesivos as Map<string, THREE.Mesh> | undefined)?.get(id); if (!m) return null; const c = m.getWorldPosition(new THREE.Vector3()), h = m.getWorldScale(new THREE.Vector3()), w = h.y / 2;
        const b = c.clone().addScaledVector(new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), -w).project(cam); return b.z < 1 ? { x: (b.x * 0.5 + 0.5) * el.clientWidth, y: (-b.y * 0.5 + 0.5) * el.clientHeight } : null; },
    };
    prender.current = (pts) => (obraGrupo ? prenderNaObra(pts, el.clientWidth, el.clientHeight, cam, obraGrupo) : null);
    const v = new THREE.Vector3();
    const girar = () => {
      quadro = requestAnimationFrame(girar); if (parado.current) return; ctl.update(); r.render(cena, cam);
      // números presos na peça: acompanham a câmera; o quadro (caixa) de cada um ao lado (só na obra aberta)
      const w = el.clientWidth, hh = el.clientHeight;
      if (grande) pintarDestaque(svg.current, contornosDe(nums.current.find((x) => x.n === ativo.current)), obraGrupo, cam, w, hh, tomDoNumero(corRef.current, ativo.current ?? 1));
      const quadros: { c: HTMLElement; x: number; y: number }[] = [];
      nums.current.forEach((nn, i) => {
        const d = rotulos.current[i]; if (!d) return;
        if (!obraGrupo) { d.style.display = "none"; return; }
        v.set(...nn.p); obraGrupo.localToWorld(v); v.project(cam);
        d.style.display = v.z < 1 ? "block" : "none";
        d.style.opacity = grande && ativo.current !== null && nn.n !== ativo.current ? "0.25" : ""; // mouse num número: ele (e o contorno dele) evidente, os outros apagados
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * hh;
        d.style.transform = `translate(${x}px, ${y}px)`;
        const c = d.lastElementChild as HTMLElement | null;
        if (grande && !nn.i && c && c !== d.firstElementChild && v.z < 1) quadros.push({ c, x, y });
      });
      arrumarQuadros(quadros, w, hh); // um para cada lado, sem um tapar o outro
    };
    girar();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); ctl.dispose(); r.dispose(); r.domElement.remove(); window.removeEventListener("pointermove", narrasta); window.removeEventListener("pointerup", nsolta); };
  }, [galeria, obra, grande]);
  useEffect(() => { if (estado === "pronto" && peca.current) colarNaPeca(peca.current, adesivos ?? []); }, [estado, adesivos]);

  return (
    <div ref={caixa} className={`relative w-full overflow-hidden rounded-md bg-[#0d0c0b] ${grande ? "" : "cursor-zoom-in"}`} style={style}
      onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => { if (grande) e.stopPropagation(); }}
      onClick={() => { if (!grande) onAmpliar(); }} title={grande ? undefined /* o aviso cobria a barra de ferramentas */ : "Clique para abrir a obra"}>
      {estado !== "pronto" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12px] text-white/60">
          {estado === "carregando" ? "Carregando a obra…" : "Obra em 3D indisponível"}
        </div>
      )}
      {grande && <Destaque id="furo-obra" ref={svg} />}
      {numeros.map((nn, i) => (
        <div key={`${nn.n}|${nn.i}`} ref={(d) => { rotulos.current[i] = d; }} className={`group absolute left-0 top-0 z-10 hover:z-20 focus-within:z-20 ${tracando !== null ? "invisible" : ""} ${colando ? "pointer-events-none opacity-40 [&_[data-quadro-numero]]:invisible" : ""}`} style={{ display: "none" }}
          onPointerEnter={() => { ativo.current = nn.n; avisarQuadro(nn, "pointerenter"); }} onPointerLeave={(e) => { avisarQuadro(nn, "pointerleave"); if (ativo.current === nn.n && !e.currentTarget.contains(document.activeElement)) ativo.current = null; }}
          onFocus={() => { ativo.current = nn.n; }} onBlur={() => { if (ativo.current === nn.n) ativo.current = null; }}>
          <div data-fio-num={!grande && chave ? `${chave}|${nn.n}|${nn.i}` : undefined} title={grande ? (nn.muitos ? "Arraste para mudar de lugar · botão direito para tirar só este ponto" : "Arraste para mudar o número de lugar na obra") : undefined}
            onContextMenu={async (e) => { e.preventDefault(); if (grande && nn.muitos && await perguntar(`Tirar só este ponto do número ${nn.n}? O número fica nos outros.`, "Tirar")) tirarPontoCb.current?.(nn.n, nn.i); }}
            onPointerDown={grande ? (e) => { e.stopPropagation(); if (e.button) return; e.preventDefault(); arrasta.current = i; desde.current = [e.clientX, e.clientY]; } : undefined}
            className={`absolute -left-[9px] -top-[9px] grid h-[18px] w-[18px] place-items-center rounded-full border border-white/80 text-[10.5px] font-bold text-white shadow ${grande ? "cursor-grab touch-none active:cursor-grabbing" : "pointer-events-none"}`}
            style={{ background: tomDoNumero(cor, nn.n) }}>{nn.n}</div>
          {grande && !nn.i && <QuadroDoNumero n={nn.n} cor={tomDoNumero(cor, nn.n)} texto={nn.texto ?? ""} tam={nn.tam ?? 14.5}
            onSalvar={(t) => onMudarNumero?.(nn.n, { texto: t })} onTam={(t) => onMudarNumero?.(nn.n, { tam: t })}
            onContornar={onMudarNumero && (() => { ativo.current = null; setTracando(nn.n); })} contornos={contornosDe(nn).length} onTirarContorno={onMudarNumero && nn.contorno ? () => onMudarNumero(nn.n, guardarContornos(contornosDe(nn).slice(0, -1))) : undefined}
            onTirar={onTirarNumero && (async () => { if (await perguntar(`Tirar o número ${nn.n} desta obra? O texto dele também sai.`, "Tirar")) onTirarNumero(nn.n); })} />}
        </div>
      ))}
      {tracando !== null && <Tracar n={tracando} cor={tomDoNumero(cor, tracando)} onFim={(pts) => {
        const c = pts && prender.current(pts); if (c) { onMudarNumero?.(tracando, guardarContornos([...contornosDe(nums.current.find((x) => x.n === tracando)), c])); ativo.current = tracando; } setTracando(null); }} />}
      {grande && tracando === null && onAdesivos && estado === "pronto" && <AdesivosNaObra caixa={caixa} cena={cenaAd} lista={adesivos ?? []} onMudar={onAdesivos} painel={colando} setPainel={setColando} />}
      {grande && tracando === null && onTitulo && <CampoTitulo titulo={titulo ?? ""} onTitulo={onTitulo} />}
      <button onClick={(e) => { e.stopPropagation(); onAmpliar(); }} title={grande ? "Fechar" : "Ampliar"} className="absolute right-1.5 top-1.5 z-10 rounded bg-black/50 p-1 text-white/80 hover:text-white">
        {grande ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
      </button>
    </div>
  );
}

const FORMAS = [["livre", "Livre", Lasso], ["redondo", "Redondo", Circle], ["retangulo", "Retângulo", RectangleHorizontal]] as const;
/** Desenhar o contorno: livre (arrasta-se uma vez em volta da parte) ou uma forma pronta (puxa-se de um canto ao outro). Só risca a linha na tela (leve); a conta é feita ao soltar. */
function Tracar({ n, cor, onFim }: { n: number; cor: string; onFim: (pts: P2[] | null) => void }) {
  const pts = useRef<P2[]>([]), linha = useRef<SVGPolylineElement>(null), curva = useRef<SVGPathElement>(null), canto = useRef<P2 | null>(null), fim = useRef(onFim); fim.current = onFim;
  const [forma, setForma] = useState<Forma>(() => FORMAS.find(([f]) => f === localStorage.getItem("obra.forma"))?.[0] ?? "livre"); // lembra a última usada
  useEffect(() => { // Esc cancela só o contorno (não fecha a obra nem a apostila)
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fim.current(null); } };
    window.addEventListener("keydown", t, true); return () => window.removeEventListener("keydown", t, true);
  }, []);
  const limpa = () => { pts.current = []; canto.current = null; linha.current?.points.clear(); curva.current?.setAttribute("d", ""); };
  const junta = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), p: P2 = [e.clientX - b.left, e.clientY - b.top], u = pts.current[pts.current.length - 1];
    if (forma !== "livre") { canto.current ??= p; pts.current = formaPuxada(forma, canto.current, p); curva.current?.setAttribute("d", caminhoFechado(pts.current)); return; }
    if (u && Math.hypot(p[0] - u[0], p[1] - u[1]) < 3) return;
    pts.current.push(p); const s = linha.current; if (s?.ownerSVGElement) { const q = s.ownerSVGElement.createSVGPoint(); q.x = p[0]; q.y = p[1]; s.points.appendItem(q); }
  };
  return (
    <div data-tracar className="absolute inset-0 z-30 cursor-crosshair touch-none select-none"
      onPointerDown={(e) => { e.stopPropagation(); if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); limpa(); junta(e); }}
      onPointerMove={(e) => { if (pts.current.length) junta(e); }} onPointerCancel={() => onFim(null)}
      onPointerUp={() => { const p = pts.current; if (!p.length) return; if (tracoValido(p)) onFim(resumirTraco(p)); else limpa(); }}>
      <svg className="absolute inset-0 h-full w-full" fill="rgba(255,255,255,0.12)" stroke={cor} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round"><polyline ref={linha} /><path ref={curva} /></svg>
      <div className="absolute left-1/2 top-4 flex -translate-x-1/2 flex-col items-center gap-2 rounded-lg bg-black/75 px-3 py-2 text-[13px] text-white">
        <div className="flex gap-1" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
          {FORMAS.map(([f, nome, Icone]) => <button key={f} aria-pressed={forma === f} onClick={() => { limpa(); setForma(f); localStorage.setItem("obra.forma", f); }}
            className={`flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 ${forma === f ? "bg-[#fffbf3] text-[#2b2520]" : "text-white/85 hover:bg-white/15 hover:text-white"}`}><Icone size={14} />{nome}</button>)}
        </div>
        <span className="whitespace-nowrap">{forma === "livre" ? `Arraste em volta da parte que o nº ${n} explica e solte` : `Puxe de um canto ao outro da parte que o nº ${n} explica e solte`} · Esc cancela</span>
      </div>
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
