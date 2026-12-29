// Prumo Celular — Galeria: só visualização. O PC fotografa a sala em 360° (6 lados de um cubo) e guarda no Drive;
// aqui as 6 fotos são desenhadas em volta de quem olha (sem montar a sala em 3D). Arrastar vira a cabeça, dois dedos aproximam, tocar numa obra vai até ela.
import { link, linkValido } from "./sync";

type Dir = [number, number, number];
interface Numero { n: number; cor: string; texto: string; d: Dir[]; contornos?: Dir[][] }
interface Ponto { nome: string; tipo?: "entrada" | "obra" | "mapa" | "livre"; foto: string; yaw: number; pitch: number; larg?: number; saltos: { i: number; d: Dir }[]; nums: Numero[] }
export interface Sala { id: string; titulo: string; materia: string; em: string; pontos: Ponto[] }
/** De que tipo é o ponto (salas mandadas antes do `tipo` existir: pelo nome). */
const tipoDe = (p: Ponto, i: number) => p.tipo ?? (i === 0 ? "entrada" : /^Mapa mental/.test(p.nome) ? "mapa" : /^Sala, ponto/.test(p.nome) ? "livre" : "obra");
const GRUPOS: ["entrada" | "obra" | "mapa" | "livre", string][] = [["entrada", "Entrada"], ["obra", "Obras"], ["mapa", "Mapas mentais"], ["livre", "Pela sala"]];
/** "3 obras · 2 mapas · 5 pontos" */
const resumo = (s: Sala) => { const c = { obra: 0, mapa: 0, livre: 0, entrada: 0 }; s.pontos.forEach((p, i) => { c[tipoDe(p, i)]++; }); return [c.obra && `${c.obra} ${c.obra > 1 ? "obras" : "obra"}`, c.mapa && `${c.mapa} ${c.mapa > 1 ? "mapas" : "mapa"}`, c.livre && `${c.livre} ${c.livre > 1 ? "pontos" : "ponto"} livres`].filter(Boolean).join(" · ") || "só a entrada"; };
/** Mesma ordem do PC (src/fotosDaSala.ts): frente, esquerda, trás, direita, cima, baixo. */
const LADOS: [number, number][] = [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2]];
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Do texto do número só passam quebra de linha e marca-texto. */
export const textoLimpo = (h: string) => h.split(/(<br>|<mark data-c="[a-z]+"[^>]*>|<\/mark>)/).map((p) =>
  p === "<br>" || p === "</mark>" ? p : /^<mark data-c="([a-z]+)"/.test(p) ? `<mark class="m-${/data-c="([a-z]+)"/.exec(p)![1]}">` : p.replace(/</g, "&lt;")).join("");
/** Direção → ponto da tela (px a partir do meio), ou null se está atrás. f: distância focal em px. */
export function projetar(d: Dir, yaw: number, pitch: number, f: number): [number, number] | null {
  const c = Math.cos(yaw), s = Math.sin(yaw), x = d[0] * c - d[2] * s, z0 = d[0] * s + d[2] * c, cp = Math.cos(pitch), sp = Math.sin(pitch);
  const y = d[1] * cp + z0 * sp, z = -d[1] * sp + z0 * cp;
  return z < -0.12 ? [(x / -z) * f, (y / z) * f] : null;
}

async function pegar<T>(q: string): Promise<T> {
  const u = link(); if (!linkValido(u)) throw new Error("Falta o link do Drive. Abra o menu → Ligação com o PC.");
  let r; try { r = await (await fetch(`${u.trim()}&${q}`)).json(); } catch { throw new Error("Sem internet agora."); }
  if (r?.erro) throw new Error(r.erro); return r as T;
}
let salas: Sala[] | null = null, erro = "", buscando = false, materiaAberta: string | null = null;
/** A matéria da sala: o que vem antes do primeiro "·" no nome (o resto é curso e aula). */
const materiaDe = (s: Sala) => s.materia.split("·")[0].trim() || "Outras";
const restoDe = (s: Sala) => s.materia.split("·").slice(1).map((x) => x.trim()).filter(Boolean).join(" · ");
/** Tela com a lista de salas; avisa quando chega. */
export function telaGaleria(mudou: () => void): string {
  if (!salas && !buscando && !erro) { buscando = true; buscarSalas().catch((e) => { erro = e.message; }).finally(() => { buscando = false; mudou(); }); }
  const vazio = `<p class="vazio">${erro ? esc(erro) : salas ? "Nenhuma sala ainda. Abra a galeria no PC: a sala vem sozinha." : "Buscando as salas…"}</p>`;
  const denovo = erro ? `<button id="gal-denovo" class="restaurar">Tentar de novo</button>` : "";
  if (!salas?.length) return `<section class="intro"><h1>Galeria</h1></section>${vazio}${denovo}`;
  // 1º nível: as matérias; 2º: as salas da matéria escolhida; depois, entrar na sala
  const materias = [...new Set(salas.map(materiaDe))];
  if (materiaAberta && !materias.includes(materiaAberta)) materiaAberta = null;
  if (!materiaAberta) return `<section class="intro"><h1>Galeria</h1></section><div class="gal-lista">${materias.map((m, k) => { const l = salas!.filter((s) => materiaDe(s) === m); return `<button class="gal-sala gal-materia" data-mat="${k}"><span class="gal-mat">Matéria</span><span class="gal-nome">${esc(m)}</span><span class="gal-qt">${l.length} ${l.length > 1 ? "salas" : "sala"}</span></button>`; }).join("")}</div>`;
  return `<button id="gal-voltar" class="gal-voltar">‹ Matérias</button><section class="intro"><h1>${esc(materiaAberta)}</h1></section><div class="gal-lista">${salas.map((s, i) => [s, i] as const).filter(([s]) => materiaDe(s) === materiaAberta).map(([s, i]) => `<button class="gal-sala" data-sala="${i}"><span class="gal-mat">${esc(restoDe(s) || "Sala")}</span><span class="gal-nome">${esc(s.titulo)}</span><span class="gal-qt">${resumo(s)}</span></button>`).join("")}</div>`;
}
async function buscarSalas() { const r = await pegar<{ salas?: Sala[] }>("galeria=1"); if (!r.salas) throw new Error("Falta atualizar o script do Drive (uma vez só)."); salas = r.salas.sort((a, b) => a.materia.localeCompare(b.materia) || a.titulo.localeCompare(b.titulo, "pt", { numeric: true })); }
/** Ao entrar na tela: busca de novo (o PC pode ter mandado outra sala). */
export const recomecar = () => { salas = null; erro = ""; materiaAberta = null; };
export function ligarTelaGaleria(mudou: () => void) {
  document.querySelectorAll<HTMLElement>("[data-sala]").forEach((b) => { b.onclick = () => abrirSala(salas![Number(b.dataset.sala)]); });
  document.querySelectorAll<HTMLElement>("[data-mat]").forEach((b) => { b.onclick = () => { materiaAberta = [...new Set(salas!.map(materiaDe))][Number(b.dataset.mat)]; mudou(); window.scrollTo(0, 0); }; });
  document.getElementById("gal-voltar")?.addEventListener("click", () => { materiaAberta = null; mudou(); });
  document.getElementById("gal-denovo")?.addEventListener("click", () => { recomecar(); mudou(); });
}

/** Desenha as 6 fotos em volta do olho. Só redesenha quando algo muda (não gasta bateria parado). */
function cuboDeFotos(tela: HTMLCanvasElement) {
  const g = tela.getContext("webgl2", { antialias: false, alpha: false }); if (!g) throw new Error("Este celular não abriu a imagem 360°.");
  const prog = g.createProgram()!;
  for (const [tipo, fonte] of [[g.VERTEX_SHADER, "#version 300 es\nin vec3 d; in vec2 u; uniform vec4 giro; uniform vec2 foco; out vec2 v; void main(){ float x=d.x*giro.x-d.z*giro.y, z=d.x*giro.y+d.z*giro.x; float y=d.y*giro.z+z*giro.w; z=-d.y*giro.w+z*giro.z; v=u; gl_Position=vec4(x*foco.x,y*foco.y,0.,-z); }"],
    [g.FRAGMENT_SHADER, "#version 300 es\nprecision mediump float; in vec2 v; uniform sampler2D foto; out vec4 cor; void main(){ cor=texture(foto,v); }"]] as const) { const s = g.createShader(tipo)!; g.shaderSource(s, fonte); g.compileShader(s); g.attachShader(prog, s); }
  g.linkProgram(prog); g.useProgram(prog);
  const pts: number[] = [];
  for (const [yaw, pitch] of LADOS) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { // canto do lado, virado como a câmera que tirou a foto
    const x = a * 1.0008, y0 = b * 1.0008, y = y0 * Math.cos(pitch) + Math.sin(pitch), z0 = y0 * Math.sin(pitch) - Math.cos(pitch);
    pts.push(x * Math.cos(yaw) + z0 * Math.sin(yaw), y, -x * Math.sin(yaw) + z0 * Math.cos(yaw), (a + 1) / 2, (1 - b) / 2); }
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
  for (const [nome, n, de] of [["d", 3, 0], ["u", 2, 12]] as const) { const l = g.getAttribLocation(prog, nome); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 20, de); }
  const giro = g.getUniformLocation(prog, "giro"), foco = g.getUniformLocation(prog, "foco"), nitidez = g.getExtension("EXT_texture_filter_anisotropic"), texs = LADOS.map(() => g.createTexture());
  return {
    por: (fotos: ImageBitmap[]) => fotos.forEach((f, i) => { g.bindTexture(g.TEXTURE_2D, texs[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f); g.generateMipmap(g.TEXTURE_2D);
      for (const e of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, e, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (nitidez) g.texParameterf(g.TEXTURE_2D, nitidez.TEXTURE_MAX_ANISOTROPY_EXT, 4); f.close(); }),
    pintar: (yaw: number, pitch: number, f: number, w: number, h: number) => { const k = Math.min(devicePixelRatio, 2.5), W = Math.round(w * k), H = Math.round(h * k); if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
      g.viewport(0, 0, W, H); g.uniform4f(giro, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)); g.uniform2f(foco, f / (w / 2), f / (h / 2)); g.clearColor(0.08, 0.09, 0.1, 1); g.clear(g.COLOR_BUFFER_BIT);
      texs.forEach((x, i) => { g.bindTexture(g.TEXTURE_2D, x); g.drawArrays(g.TRIANGLE_STRIP, i * 4, 4); }); },
    soltar: () => g.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

export function abrirSala(sala: Sala) {
  const el = document.createElement("div"); el.className = "gal";
  el.innerHTML = `<canvas class="gal-cena"></canvas><svg class="gal-svg"><path fill="none" stroke-width="3" stroke-linejoin="round"/></svg><div class="gal-marcas"></div>
    <div class="gal-topo"><button class="gal-x" aria-label="Fechar">✕</button><span class="gal-tit"></span></div><nav class="gal-pontos"></nav><div class="gal-espera" role="status"></div><div class="gal-texto"></div>`;
  document.body.append(el);
  const $ = <T extends Element>(q: string) => el.querySelector<T>(q)!, marcas = $<HTMLElement>(".gal-marcas"), espera = $<HTMLElement>(".gal-espera"), painel = $<HTMLElement>(".gal-texto"), traco = $<SVGPathElement>(".gal-svg path");
  let cubo: ReturnType<typeof cuboDeFotos>; try { cubo = cuboDeFotos($<HTMLCanvasElement>(".gal-cena")); } catch (e) { espera.textContent = (e as Error).message; espera.classList.add("sim"); $<HTMLElement>(".gal-x").onclick = () => el.remove(); return; }
  // escolher o ponto: agrupado em Entrada, Obras, Mapas mentais e Pela sala (antes só dava para ir pelas bolinhas das obras)
  const barra = $<HTMLElement>(".gal-pontos"), curto = (p: Ponto, i: number) => { const k = tipoDe(p, i); return k === "livre" ? p.nome.replace(/^Sala, ponto /, "") : k === "mapa" ? p.nome.replace(/^Mapa mental /, "").replace(/^(\d+):\s*/, "$1 · ") : p.nome; };
  for (const [tipo, rotulo] of GRUPOS) { const ids = sala.pontos.map((p, i) => i).filter((i) => tipoDe(sala.pontos[i], i) === tipo); if (!ids.length || (tipo === "entrada" && sala.pontos.length < 2)) continue;
    const g = document.createElement("div"); g.className = "gal-grupo"; g.innerHTML = `<span class="gal-rotulo">${rotulo}</span>`;
    for (const i of ids) { const b = document.createElement("button"); b.dataset.p = String(i); b.textContent = curto(sala.pontos[i], i); b.onclick = () => ir(i); g.append(b); }
    barra.append(g); }
  const fotos = new Map<number, Promise<string[]>>(); let aqui = -1, vez = 0, yaw = 0, pitch = 0, campo = 70, aberto: Numero | null = null, itens: { e: HTMLElement; d: Dir; nome?: HTMLElement; lw?: number; lh?: number }[] = [], pedido = 0;
  // guarda só as 4 últimas fotos na memória (nada fica no aparelho)
  const foto = (i: number) => { let p = fotos.get(i); if (p) fotos.delete(i); else { p = pegar<string[]>(`foto=${encodeURIComponent(sala.pontos[i].foto)}`); p.catch(() => fotos.delete(i)); } fotos.set(i, p); while (fotos.size > 4) fotos.delete(fotos.keys().next().value!); return p; };
  const pintar = () => { pedido = 0;
    const w = el.clientWidth, h = el.clientHeight, f = Math.max(w, h) / 2 / Math.tan((campo * Math.PI) / 360);
    if (aqui >= 0) cubo.pintar(yaw, pitch, f, w, h);
    for (const { e, d } of itens) { const p = projetar(d, yaw, pitch, f), ver = !!p && Math.abs(p[0]) < w / 2 + 40 && Math.abs(p[1]) < h / 2 + 40; e.style.display = ver ? "" : "none"; if (ver) e.style.transform = `translate(${w / 2 + p![0]}px, ${h / 2 + p![1]}px)`; }
    // nomes sem amontoar: aparece primeiro o do meio da tela; o que ficaria em cima de outro some (a bolinha continua)
    const postos: number[][] = [];
    for (const { it, p } of itens.filter((x) => x.nome).map((it) => ({ it, p: projetar(it.d, yaw, pitch, f) })).filter((x) => x.p).sort((a, b) => Math.hypot(...a.p!) - Math.hypot(...b.p!))) {
      const cx = p![0], cy = p![1] + 16, livre = !postos.some((q) => Math.abs(cx - q[0]) < (it.lw! + q[2]) / 2 + 6 && cy < q[1] + q[3] + 6 && q[1] < cy + it.lh! + 6);
      it.nome!.style.opacity = livre ? "1" : "0"; if (livre) postos.push([cx, cy, it.lw!, it.lh!]);
    }
    traco.setAttribute("stroke", aberto?.cor ?? ""); traco.setAttribute("d", (aberto?.contornos ?? []).map((l) => { const ps = l.map((d) => projetar(d, yaw, pitch, f)); return ps.some((p) => !p) ? "" : `M${ps.map((p) => `${w / 2 + p![0]} ${h / 2 + p![1]}`).join("L")}Z`; }).join(" "));
  };
  const redesenhar = () => { pedido ||= requestAnimationFrame(pintar); };
  const abrirNumero = (n: Numero | null) => { aberto = n; painel.innerHTML = n ? `<b style="background:${/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d.,%\s/]+\))$/i.test(n.cor) ? n.cor : "#a8823f"}">${n.n}</b><div>${textoLimpo(n.texto) || "Sem texto."}</div>` : ""; painel.classList.toggle("sim", !!n); redesenhar(); };
  /** Campo de visão que mostra a obra inteira, com uma folga. */
  const inteira = (p: Ponto) => { const w = el.clientWidth, h = el.clientHeight; return p.larg ? Math.max(45, Math.min(100, (Math.atan((Math.max(w, h) / w) * Math.tan(Math.min(2.4, p.larg * 1.08) / 2)) * 360) / Math.PI)) : 85; };
  const ir = async (i: number) => { const minha = ++vez, p = sala.pontos[i]; abrirNumero(null); espera.textContent = "Abrindo…"; espera.classList.add("sim");
    try { const l = await foto(i); // já abertas antes de mostrar: troca sem piscar
      const imgs = await Promise.all(l.map(async (src) => { return createImageBitmap(await (await fetch(src)).blob()); })); if (minha !== vez || !el.isConnected) return;
      cubo.por(imgs);
      barra.querySelectorAll<HTMLElement>("button[data-p]").forEach((b) => { const so = Number(b.dataset.p) === i; b.classList.toggle("sim", so); if (so) b.scrollIntoView({ inline: "center", block: "nearest" }); });
      aqui = i; yaw = p.yaw; pitch = p.pitch; campo = inteira(p); $(".gal-tit").textContent = i ? p.nome : sala.titulo; espera.classList.remove("sim");
      itens = []; marcas.replaceChildren();
      const por = (d: Dir, classe: string, html: string, toque: () => void) => { const b = document.createElement("button"); b.className = classe; b.innerHTML = html; b.onclick = toque; marcas.append(b); const nome = b.querySelector<HTMLElement>("span") ?? undefined; itens.push({ e: b, d, nome, lw: nome?.offsetWidth, lh: nome?.offsetHeight }); return b; };
      for (const s of p.saltos) por(s.d, "gal-salto", `<i></i><span>${esc(sala.pontos[s.i].nome)}</span>`, () => ir(s.i));
      for (const n of p.nums) for (const d of n.d) por(d, "gal-num", `<i>${n.n}</i>`, () => abrirNumero(aberto === n ? null : n)).querySelector<HTMLElement>("i")!.style.background = n.cor;
      pintar();
    } catch (e) { if (minha !== vez) return; espera.innerHTML = `${esc((e as Error).message || "A foto não abriu.")}<br><button>Tentar de novo</button>`; espera.querySelector("button")!.onclick = () => ir(i); if (aqui >= 0) setTimeout(() => { if (minha === vez) espera.classList.remove("sim"); }, 4000); }
  };
  // dedos: um vira a cabeça, dois aproximam
  const dedos = new Map<number, [number, number]>(); let andou = 0;
  const longe = () => { const [a, b] = [...dedos.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  el.addEventListener("pointerdown", (e) => { if ((e.target as Element).closest(".gal-topo, .gal-texto, .gal-espera")) return; if (!dedos.size) andou = 0; dedos.set(e.pointerId, [e.clientX, e.clientY]); });
  el.addEventListener("pointermove", (e) => { const a = dedos.get(e.pointerId); if (!a) return; const antes = longe();
    const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); andou += Math.abs(dx) + Math.abs(dy);
    if (dedos.size > 1) { const d = longe(); if (antes && d) campo = Math.max(22, Math.min(105, (campo * antes) / d)); }
    else { const k = ((campo * Math.PI) / 180) / Math.max(el.clientWidth, el.clientHeight); yaw += dx * k; pitch = Math.max(-1.4, Math.min(1.4, pitch + dy * k)); }
    redesenhar(); });
  const tira = (e: PointerEvent) => { dedos.delete(e.pointerId); }; el.addEventListener("pointerup", tira); el.addEventListener("pointercancel", tira);
  el.addEventListener("click", (e) => { if (andou > 12 && (e.target as Element).closest(".gal-marcas")) { e.stopPropagation(); e.preventDefault(); } andou = 0; }, true); // arrastou por cima de uma marca: não é toque
  const tamanho = () => redesenhar(); window.addEventListener("resize", tamanho);
  // o botão Voltar do Android fecha a sala
  const fechar = () => { window.removeEventListener("popstate", fechar); window.removeEventListener("resize", tamanho); vez++; cubo.soltar(); el.remove(); };
  history.pushState({ galeria: 1 }, ""); window.addEventListener("popstate", fechar); $<HTMLElement>(".gal-x").onclick = () => history.back();
  ir(0);
}
