import "@fontsource-variable/newsreader";
import "@fontsource-variable/instrument-sans";
import "./estilo.css";
import {
  active, cancel, createChannel, removeActive, Importance, isPermissionGranted, pending, requestPermission, Schedule, sendNotification,
} from "@tauri-apps/plugin-notification";
import { agendamentos, proximo, ROTINA_PADRAO, type ItemRotina } from "./rotina";
import * as sync from "./sync";
import { impactFeedback } from "@tauri-apps/plugin-haptics";
import { invoke } from "@tauri-apps/api/core";

/** Tema: claro, escuro ou automático (claro das 6h às 18h, escuro à noite). */
type Tema = "auto" | "claro" | "escuro";
const temaEscolhido = (): Tema => (localStorage.getItem("prumo.tema") as Tema) || "auto";
function aplicarTema() {
  const t = temaEscolhido(), h = new Date().getHours();
  const escuro = t === "escuro" || (t === "auto" && (h < 6 || h >= 18));
  document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
}
aplicarTema();

/** Vibração curta ao tocar (sensação de app nativo); em navegador comum não faz nada. */
const vibrar = (forca: "light" | "medium" | "heavy" = "light") => { impactFeedback(forca).catch(() => {}); };
/** O widget da tela inicial lê este arquivo: a rotina ativa (ele calcula o próximo) e a aula do dia. */
function atualizarWidget() {
  const pc = sync.resumo();
  const aula = pc?.aula ? `${pc.aula.materia} · Aula ${pc.aula.aula} · bloco ${Math.min(5, sync.blocosVistos(pc) + 1)} de 5` : "";
  const itens = rotina.filter((r) => r.ativo).map((r) => ({ h: r.hora, t: partes(r.titulo).nome, d: r.dias }));
  // Sessões do Arthur para a faixa por cima dos outros apps (lidas pelo código Android)
  const sessoes = sessoesDoArthur(pc).map((x) => ({ ini: x.ini.getTime(), fim: x.fim.getTime() }));
  invoke("salvar_widget", { json: JSON.stringify({ aula, itens, sessoes }) }).catch(() => {});
}

const CHAVE = "prumo.rotina";
const CANAL = "rotina";
const DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];
const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Quando a rotina padrão do Prumo muda, o celular pega a nova sozinho (sobe este número)
const VERSAO_ROTINA = "5";
function ler(): ItemRotina[] {
  if (localStorage.getItem("prumo.rotina.versao") !== VERSAO_ROTINA) {
    localStorage.setItem("prumo.rotina.versao", VERSAO_ROTINA);
    localStorage.removeItem(CHAVE);
    localStorage.removeItem("prumo.ativado"); // reagenda os avisos com a rotina nova
  }
  try { const v = JSON.parse(localStorage.getItem(CHAVE) ?? ""); if (Array.isArray(v)) return v; } catch { /* padrão */ }
  return structuredClone(ROTINA_PADRAO);
}
let rotina = ler();
let editando = false;
let ligacao = false; // tela "Ligação com o PC"
let menuAberto = false;
let diaTodo = false;
let cartoesAberto = false;
let telaAntes = "";
let telaMudou = false;
let cartaoI = 0, virado = false;
const respondidos = new Set<number>();
let alterado = false;
let aviso: { tipo: "ok" | "erro"; texto: string } | null = null;
const salvar = () => { localStorage.setItem(CHAVE, JSON.stringify(rotina)); alterado = true; };

async function permitir(): Promise<boolean> {
  if (await isPermissionGranted()) return true;
  return (await requestPermission()) === "granted";
}

/** Cancela os avisos antigos e agenda de novo toda a rotina ativa. */
async function ativar(silencioso = false) {
  try {
    if (!(await permitir())) { aviso = { tipo: "erro", texto: "O Android não deixou avisar. Libere as notificações do Prumo nas configurações." }; return desenhar(); }
    await createChannel({ id: CANAL, name: "Rotina", description: "Avisos da rotina do Prumo", importance: Importance.High, vibration: true });
    const antigos = await pending().catch(() => []);
    if (antigos.length) await cancel(antigos.map((p) => p.id));
    const lista = agendamentos(rotina);
    const pc = sync.resumo();
    const aulaTxt = pc?.aula ? `${pc.aula.materia} · Aula ${pc.aula.aula}` : "";
    for (const a of lista) {
      const hhmm = `${String(a.hora).padStart(2, "0")}:${String(a.minuto).padStart(2, "0")}`;
      sendNotification({
        id: a.id, channelId: CANAL, title: a.titulo, body: aulaTxt && /^Aula do G7/.test(a.titulo) ? aulaTxt : `Prumo · ${hhmm}`,
        schedule: Schedule.interval(a.weekday ? { weekday: a.weekday, hour: a.hora, minute: a.minuto, second: 0 } : { hour: a.hora, minute: a.minuto, second: 0 }, true),
      });
    }
    // Compromissos e contas do PC: um aviso na véspera e outro perto da hora
    for (const e of eventos(pc)) sendNotification({ id: e.id, channelId: CANAL, title: e.titulo, body: e.corpo, schedule: Schedule.at(e.quando, false, true), ...(e.fixo ? { ongoing: true, autoCancel: false } : {}) });
    localStorage.setItem("prumo.aviso.assin", assinaturaAvisos(pc));
    localStorage.setItem("prumo.ativado", new Date().toISOString());
    atualizarWidget();
    alterado = false;
    if (!silencioso) aviso = { tipo: "ok", texto: `${lista.length} avisos agendados.` };
  } catch (e) { aviso = { tipo: "erro", texto: `Não deu para agendar: ${e}` }; }
  desenhar();
}


const assinaturaAvisos = (pc: sync.ResumoPc | null) => JSON.stringify(["sessoes-1", pc?.aula?.id, pc?.compromissos, pc?.contas]);
/** Avisos de data marcada (compromissos e contas dos próximos 14 dias), só os que ainda vão acontecer. */
function eventos(pc: sync.ResumoPc | null) {
  const out: { id: number; titulo: string; corpo: string; quando: Date; fixo?: boolean }[] = [];
  const agora = new Date();
  const em = (data: string, h: number, m = 0) => { const [a, mm, d] = data.split("-").map(Number); return new Date(a, mm - 1, d, h, m); };
  const vespera = (data: string) => { const d = em(data, 20); d.setDate(d.getDate() - 1); return d; };
  // Sessões do Arthur: aviso 30 min antes, aviso FIXO (não sai da barra) durante, e "terminou" no fim
  sessoesDoArthur(pc).forEach((s, k) => {
    const id = 970000 + k * 3;
    if (s.ini > agora) out.push({ id: id + 1, titulo: "Sessão do Arthur em 30 min", corpo: "Pegue agora o que precisa do quarto.", quando: new Date(s.ini.getTime() - 30 * 60_000) });
    // O aviso fixo e a faixa por cima dos apps vêm do serviço Android (PrumoSessao.kt)
    out.push({ id: id + 2, titulo: "Sessão do Arthur terminou", corpo: "Já pode entrar no quarto.", quando: s.fim });
  });
  (pc?.compromissos ?? []).forEach((c, k) => {
    if (SESSAO.test(c.titulo)) return;
    out.push({ id: 900000 + k * 2, titulo: `Amanhã: ${c.titulo}`, corpo: [c.hora, c.local].filter(Boolean).join(" · ") || "Prumo", quando: vespera(c.data) });
    if (c.hora) { const [h, m] = c.hora.split(":").map(Number); const q = em(c.data, h, m); q.setMinutes(q.getMinutes() - 60);
      out.push({ id: 900001 + k * 2, titulo: `Em 1 hora: ${c.titulo}`, corpo: [c.hora, c.local].filter(Boolean).join(" · "), quando: q }); }
  });
  (pc?.contas ?? []).forEach((c, k) => {
    const d = em(c.vencimento, 9); d.setDate(d.getDate() - 1);
    out.push({ id: 950000 + k * 2, titulo: `Conta vence amanhã: ${c.nome}`, corpo: c.valor ?? "Prumo", quando: d });
    out.push({ id: 950001 + k * 2, titulo: `Conta vence hoje: ${c.nome}`, corpo: c.valor ?? "Prumo", quando: em(c.vencimento, 9) });
  });
  return out.filter((e) => e.quando > agora);
}

const SESSAO = /^Sessões do Arthur/;
/** Seg 18h–21h, qui 19h, sex 9h30, sáb 9h (1h): próximos 14 dias. */
function sessoesPadrao() {
  const fixas: Record<number, [string, number]> = { 1: ["18:00", 180], 4: ["19:00", 60], 5: ["09:30", 60], 6: ["09:00", 60] };
  const out: { titulo: string; data: string; hora: string | null; local: string | null; duracao?: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const f = fixas[d.getDay()]; if (!f) continue;
    const data = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ titulo: "Sessões do Arthur", data, hora: f[0], local: null, duracao: f[1] });
  }
  return out;
}
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}h${String(d.getMinutes()).padStart(2, "0")}`;
/** Sessões do Arthur que ainda não acabaram (início e fim como datas). */
function sessoesDoArthur(pc: sync.ResumoPc | null) {
  const agora = new Date();
  // Sem as sessões vindas do PC (PC ainda não atualizado), usa o horário fixo da semana
  let lista = (pc?.compromissos ?? []).filter((c) => SESSAO.test(c.titulo) && c.hora);
  if (!lista.length) lista = sessoesPadrao();
  return lista.map((c) => {
    const [a, mm, d] = c.data.split("-").map(Number); const [h, m] = c.hora!.split(":").map(Number);
    const ini = new Date(a, mm - 1, d, h, m);
    return { ini, fim: new Date(ini.getTime() + (c.duracao ?? 60) * 60_000) };
  }).filter((s) => s.fim > agora);
}
/** Tira da barra o aviso fixo de sessão que já acabou (o Android não o tira sozinho). */
async function limparSessaoFixa() {
  try {
    const emCurso = sessoesDoArthur(sync.resumo()).some((s) => s.ini <= new Date());
    if (emCurso) return;
    const fixos = (await active()).filter((n) => n.id >= 970000 && n.id < 980000 && (n.id - 970000) % 3 === 0);
    if (fixos.length) await removeActive(fixos.map((n) => ({ id: n.id, tag: n.tag })));
  } catch { /* sem permissão */ }
}
/** Faixa no topo do app: vermelha durante a sessão, amarela nos 30 min antes. */
function faixaSessao(pc: sync.ResumoPc | null) {
  const agora = new Date();
  const s = sessoesDoArthur(pc).find((x) => x.ini.getTime() - 30 * 60_000 <= agora.getTime());
  if (!s) return "";
  return s.ini <= agora
    ? `<div class="faixa-sessao agora">🚪 Sessão do Arthur até ${hhmm(s.fim)} — NÃO ENTRE NO QUARTO</div>`
    : `<div class="faixa-sessao logo">Sessão do Arthur às ${hhmm(s.ini)} — pegue o que precisa do quarto agora</div>`;
}

let sincronizando = false;
async function sincronizar(silencioso = true) {
  if (!sync.linkValido(sync.link()) || sincronizando) return;
  sincronizando = true;
  try {
    const pc = await sync.sincronizar();
    // Aula, compromissos ou contas mudaram no PC: reagenda os avisos com os nomes novos
    if (pc && localStorage.getItem("prumo.ativado") && localStorage.getItem("prumo.aviso.assin") !== assinaturaAvisos(pc)) await ativar(true);
    atualizarWidget();
    if (!silencioso) aviso = { tipo: "ok", texto: "Sincronizado com o PC." }; }
  catch (e) { if (!silencioso) aviso = { tipo: "erro", texto: `Não sincronizou: ${e instanceof Error ? e.message : e}` }; }
  sincronizando = false;
  atualizarWidget();
  if (!editando && (document.activeElement === document.body || !silencioso)) desenhar();
}
const DATA_CURTA = (d: string) => { const [, m, dd] = d.split("-"); return `${dd}/${m}`; };
/** Cartão da aula (com o botão "Bloco feito"); no topo, quando o próximo aviso é um bloco da aula. */
function cartaoAula(pc: sync.ResumoPc, hora?: string) {
  if (!pc.aula) return "";
  const vistos = sync.blocosVistos(pc);
  const fim = vistos >= 5;
  return `
    <div class="rotulo">${hora ? `<span class="pulso"></span>` : ""}Aula do G7 · ${esc(pc.aula.curso)}${hora ? ` · ${hora}` : ""}</div>
    <div class="tit-aula">${esc(pc.aula.materia)} · Aula ${pc.aula.aula}</div>
    <div class="sub-aula">${esc(pc.aula.titulo)}</div>
    <div class="barras">${[0, 1, 2, 3, 4].map((k) => `<span class="${k < vistos ? "sim" : ""}"></span>`).join("")}</div>
    <div class="linha-aula"><span>${fim ? "Aula concluída" : `Bloco ${vistos + 1} de 5`}</span>
      ${!fim && pc.aula.id ? `<button id="bloco" class="bt-bloco">Bloco feito</button>` : ""}</div>`;
}
const TURNOS = [["manha", "Manhã", "8h30"], ["almoco", "Almoço", "12h"], ["noite", "Depois do trabalho", "20h"]] as const;
function casaHtml(pc: sync.ResumoPc) {
  const lista = sync.casaAgora(pc);
  if (!lista.length) return "";
  const n = new Date(), hoje = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
  const feitas = lista.filter((t) => t.feito).length;
  return `<section class="periodo"><h2>Casa hoje · ${feitas}/${lista.length}</h2>${TURNOS.map(([id, nome, hora]) => {
    const itens = lista.filter((t) => t.turno === id);
    if (!itens.length) return "";
    const rot = `${nome} · ${hora}`;
    return `<div class="turno">${rot}</div><ul>${itens.map((t) => `<li class="item ${t.feito ? "feita" : ""}">
      <button class="marcar ${t.feito ? "sim" : ""}" data-casa="${t.id}" data-op="${t.feito ? "desfiz" : "fiz"}" aria-label="Fiz"></button>
      <div class="corpo"><div class="nome">${esc(t.titulo)}</div>${!t.feito && t.desde < hoje ? `<div class="extra atraso">desde ${DATA_CURTA(t.desde)}</div>` : ""}</div>
      ${t.feito ? "" : `<button class="nao-fiz" data-casa="${t.id}" data-op="adiar">Não fiz</button>`}</li>`).join("")}</ul>`;
  }).join("")}</section>`;
}
function palacioHtml(pc: sync.ResumoPc) {
  const p = pc.palacio;
  if (!p || (!p.percorrer.length && !p.construir)) return "";
  return `<section class="periodo"><h2>Palácio da memória · 20h45</h2><section class="cartao">
    ${p.percorrer.length ? p.percorrer.map((g) => `<div class="rot">Galeria do dia${g.emObra ? " · em obra" : ""}</div>
      <div class="tit">${esc(g.nome)}</div>
      <ol class="pavs">${g.pavilhoes.map((v) => `<li>${esc(v)}</li>`).join("")}</ol>`).join("")
      : `<div class="rot">Galeria do dia</div><div class="sub">Nenhuma aula da revisão tem galeria. Percorra a de ontem.</div>`}
    ${p.construir ? `<div class="construir">Construir: ${esc(p.construir)}</div>` : ""}
  </section></section>`;
}
const textoRev = (r: { id: number; texto: string } | string) => (typeof r === "string" ? r : r.texto);
function painelPc(aulaNoTopo: boolean) {
  const pc = sync.resumo(), feitas = new Set(sync.feitas()), fila = sync.pendentes();
  const tarefas = (pc?.tarefas ?? []).filter((t) => !feitas.has(t.id));
  const caixa = `
    <section class="periodo"><h2>Anotar rápido</h2>
      <form id="anotar" class="anotar"><input id="texto" placeholder="O que veio à cabeça?" autocomplete="off"/><button>Anotar</button></form>
      ${fila.length ? `<p class="fila">${fila.length} esperando o PC</p>` : ""}
    </section>`;
  if (!pc) return caixa;
  const revs = pc.revisoes.filter((r) => typeof r === "string" || !sync.revisaoFeita(r.id));
  return `
    ${pc.aula && !aulaNoTopo ? `<section class="cartao">${cartaoAula(pc)}</section>` : ""}
    ${revs.length ? `<section class="periodo"><h2>Revisões de hoje · ${revs.length}</h2><ul>${revs.map((r) => `<li class="item"><div class="corpo"><div class="nome">${esc(textoRev(r))}</div>
      ${typeof r === "string" ? "" : `<div class="rev-bts"><button class="rev ok" data-r="${r.id}" data-l="1">Lembrei</button><button class="rev" data-r="${r.id}" data-l="0">Esqueci</button></div>`}</div></li>`).join("")}</ul></section>` : ""}
    ${casaHtml(pc)}
    ${palacioHtml(pc)}
    ${tarefas.length ? `<section class="periodo"><h2>Tarefas</h2><ul>${tarefas.map((t) => `<li class="item"><button class="marcar" data-t="${t.id}" aria-label="Feita"></button><div class="corpo"><div class="nome">${esc(t.titulo)}</div><div class="extra">${t.minutos} min${t.data ? ` · ${DATA_CURTA(t.data)}` : ""}</div></div></li>`).join("")}</ul></section>` : ""}
    ${pc.compromissos.length || pc.contas?.length ? `<section class="periodo"><h2>Próximos dias</h2><ul>
      ${pc.compromissos.filter((c) => !SESSAO.test(c.titulo)).slice(0, 4).map((c) => `<li class="item"><div class="hora">${DATA_CURTA(c.data)}</div><div class="corpo"><div class="nome">${esc(c.titulo)}</div>${c.hora || c.local ? `<div class="extra">${[c.hora, c.local].filter(Boolean).map((x) => esc(x!)).join(" · ")}</div>` : ""}</div></li>`).join("")}
      ${(pc.contas ?? []).slice(0, 4).map((c) => `<li class="item"><div class="hora">${DATA_CURTA(c.vencimento)}</div><div class="corpo"><div class="nome">Pagar: ${esc(c.nome)}</div>${c.valor ? `<div class="extra">${esc(c.valor)}</div>` : ""}</div></li>`).join("")}
    </ul></section>` : ""}
    ${caixa}`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const min = (h: string) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const saudacao = (h: number) => (h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite");
const PERIODOS = [
  { nome: "Manhã", de: 0, ate: 12 * 60 },
  { nome: "Tarde", de: 12 * 60, ate: 18 * 60 },
  { nome: "Noite", de: 18 * 60, ate: 24 * 60 },
];
/** Título curto e o detalhe (entre parênteses ou depois do travessão), para a linha do tempo respirar. */
const partes = (t: string) => { const m = t.match(/^(.*?)\s*(?:\((.*)\)|—\s*(.*))?$/); return { nome: m?.[1] || t, extra: m?.[2] ?? m?.[3] ?? "" }; };
function falta(ate: Date, agora: Date) {
  const m = Math.round((ate.getTime() - agora.getTime()) / 60000);
  if (m < 60) return `em ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return h < 24 ? `em ${h}h${r ? String(r).padStart(2, "0") : ""}` : DIAS_LONGOS[ate.getDay()];
}

function telaPc() {
  return `
      <section class="intro"><h1>Ligação com o PC</h1></section>
      <section class="periodo"><input id="link" class="link" value="${esc(sync.link())}" placeholder="Link da ponte do Drive (…/exec?k=…)"/>
        <button id="sincronizar" class="restaurar">Salvar e sincronizar</button>
        <p class="fila">${sync.ultimo() ? `Última sincronização: ${new Date(sync.ultimo()!).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Ainda não sincronizou."}${sync.offline() ? " · sem internet agora" : ""}</p></section>`;
}
function telaCartoes() {
  const todos = (sync.resumo()?.cartoes ?? []).filter((c) => !respondidos.has(c.id));
  if (!todos.length) return `<section class="intro"><h1>Flashcards</h1></section>
    <p class="vazio">${respondidos.size ? `Pronto: ${respondidos.size} cartões treinados.` : "Nenhum cartão ainda. Crie os flashcards da aula no Prumo do PC."}</p>`;
  const c = todos[cartaoI % todos.length];
  return `<section class="intro"><h1>Flashcards</h1><p>${todos.length} para treinar</p></section>
    <button id="cartao" class="cartao-fc ${virado ? "virado" : ""}">
      <span class="fc-aula">${esc(c.aula)}</span>
      <span class="fc-texto">${esc(virado ? c.verso : c.frente)}</span>
      <span class="fc-dica">${virado ? "Resposta" : "Pergunta"}</span>
    </button>
    ${virado ? `<div class="fc-bts"><button class="rev" data-fc="${c.id}" data-a="0">Errei</button><button class="rev ok" data-fc="${c.id}" data-a="1">Acertei</button></div>` : ""}`;
}

function gaveta() {
  if (!menuAberto) return "";
  const tela = editando ? "rotina" : ligacao ? "pc" : cartoesAberto ? "cartoes" : "hoje";
  const item = (id: string, rotulo: string, icone: string) =>
    `<button data-ir="${id}" class="gav-item ${tela === id ? "atual" : ""}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icone}</svg>${rotulo}</button>`;
  return `<div id="fundo" class="gav-fundo"></div>
    <nav class="gaveta">
      <div class="gav-topo">Prumo</div>
      ${item("hoje", "Hoje", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}
      ${item("anotar", "Anotar rápido", '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')}
      ${item("cartoes", "Flashcards", '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>')}
      ${item("rotina", "Editar rotina e avisos", '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>')}
      ${item("pc", "Ligação com o PC", '<rect x="2" y="4" width="14" height="10" rx="1.5"/><path d="M6 18h6M9 14v4"/><rect x="18" y="8" width="4" height="10" rx="1"/>')}
      <div class="gav-tema"><div class="rot-tema">Visual</div><div class="temas">
        ${([["auto", "Dia e noite"], ["claro", "Claro"], ["escuro", "Escuro"]] as const).map(([id, nome]) => `<button data-tema="${id}" class="${temaEscolhido() === id ? "sim" : ""}">${nome}</button>`).join("")}
      </div></div>
    </nav>`;
}

function desenhar() {
  const telaAgora = editando ? "rotina" : ligacao ? "pc" : cartoesAberto ? "cartoes" : "hoje";
  telaMudou = telaAgora !== telaAntes; telaAntes = telaAgora;
  const agora = new Date();
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();
  const p = proximo(rotina, agora);
  const ativado = !!localStorage.getItem("prumo.ativado");
  const lista = rotina.map((r, i) => ({ r, i })).filter(({ r }) => editando || (r.ativo && r.dias.includes(agora.getDay())))
    .sort((a, b) => min(a.r.hora) - min(b.r.hora));
  const data = agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const pcAgora = sync.resumo();
  const aulaNoTopo = !!(p && pcAgora?.aula && /^Aula do G7/.test(p.item.titulo) && sync.blocosVistos(pcAgora) < 5);
  const passados = editando || diaTodo ? 0 : lista.filter(({ r }) => min(r.hora) < agoraMin).length;
  const visiveis = editando || diaTodo ? lista : lista.filter(({ r }) => min(r.hora) >= agoraMin);

  const linha = ({ r, i }: { r: ItemRotina; i: number }) => {
    const passou = !editando && min(r.hora) < agoraMin;
    const eProx = !editando && p?.item === r && p.quando.toDateString() === agora.toDateString();
    const { nome, extra } = partes(r.titulo);
    return `
      <li class="item ${passou ? "passou" : ""} ${eProx ? "prox" : ""} ${r.ativo ? "" : "desligado"}">
        <div class="trilho"><span class="ponto"></span></div>
        ${editando ? `<input class="hora-ed" type="time" value="${r.hora}" data-i="${i}" data-c="hora"/>` : `<div class="hora">${r.hora}</div>`}
        <div class="corpo">
          <div class="nome">${esc(nome)}</div>
          ${extra ? `<div class="extra">${esc(extra)}</div>` : ""}
          ${editando ? `<div class="dias">${DIAS.map((d, k) => `<button class="dia ${r.dias.includes(k) ? "sim" : ""}" data-i="${i}" data-d="${k}" aria-label="${DIAS_LONGOS[k]}">${d}</button>`).join("")}</div>` : ""}
        </div>
        ${editando ? `<label class="chave"><input type="checkbox" data-i="${i}" data-c="ativo" ${r.ativo ? "checked" : ""}/><span></span></label>` : ""}
      </li>`;
  };

  document.getElementById("app")!.innerHTML = `
    ${faixaSessao(pcAgora)}
    <header class="topo">
      <div class="marca">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="15.2" y="5" width="1.6" height="12" fill="currentColor"/><path d="M12.3 17 L19.7 17 L16 26 Z" fill="currentColor"/></svg>
        <div><div class="logo">Prumo</div><div class="lema">estudo e vida</div></div>
      </div>
      <button id="menu" class="menu-bt" aria-label="Menu"><span></span><span></span><span></span></button>
    </header>

    <main class="tela ${telaMudou ? "entrar" : ""}">
    ${ligacao || cartoesAberto ? `${ligacao ? telaPc() : telaCartoes()}<div class="espaco"></div>` : editando ? `
      <section class="intro"><h1>Sua rotina</h1></section>` : `
      <section class="intro">
        <div class="data">${esc(data)}</div>
        <h1>${saudacao(agora.getHours())}.</h1>
        ${sync.offline() && sync.ultimo() ? `<p class="offline">Sem internet · mostrando os dados de ${new Date(sync.ultimo()!).toLocaleString("pt-BR", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</p>` : ""}
      </section>
      <section class="destaque">
        ${aulaNoTopo ? `<div class="grande">${p!.item.hora}</div>${cartaoAula(pcAgora!, falta(p!.quando, agora))}` : `
        <div class="rotulo"><span class="pulso"></span>${p ? `Próximo · ${falta(p.quando, agora)}` : "Nenhum aviso ligado"}</div>
        ${p ? `<div class="grande">${p.item.hora}</div><div class="oque">${esc(partes(p.item.titulo).nome)}</div>` : ""}`}
        ${ativado && !alterado ? "" : `<div class="estado">Ligando os avisos…</div>`}
      </section>`}

    ${ligacao || cartoesAberto ? "" : `${aviso ? `<div class="toast ${aviso.tipo}">${esc(aviso.texto)}</div>` : ""}
    ${editando ? "" : painelPc(aulaNoTopo)}
    ${editando ? "" : `<h2 class="secao">Rotina de hoje</h2>`}

    ${PERIODOS.map((per) => {
      const itens = visiveis.filter(({ r }) => min(r.hora) >= per.de && min(r.hora) < per.ate);
      return itens.length ? `<section class="periodo"><h2>${per.nome}</h2><ul>${itens.map(linha).join("")}</ul></section>` : "";
    }).join("")}
    ${!editando && visiveis.length === 0 ? `<p class="vazio">${lista.length ? "O dia acabou. Bom descanso." : "Nada para hoje."}</p>` : ""}
    ${!editando && (passados || diaTodo) ? `<button id="dia-todo" class="restaurar">${diaTodo ? "Esconder o que já passou" : `Ver o dia todo (${passados} já passaram)`}</button>` : ""}
    ${editando ? `<button id="restaurar" class="restaurar">Voltar à rotina padrão do Prumo</button>` : ""}
    <div class="espaco"></div>`}
    </main>
    ${gaveta()}
`;

  document.getElementById("menu")!.onclick = () => { menuAberto = true; vibrar("light"); desenhar(); };
  document.querySelectorAll<HTMLButtonElement>("button[data-tema]").forEach((el) => {
    el.onclick = () => { localStorage.setItem("prumo.tema", el.dataset.tema!); aplicarTema(); vibrar(); desenhar(); };
  });
  document.getElementById("fundo")?.addEventListener("click", () => { menuAberto = false; desenhar(); });
  document.querySelectorAll<HTMLButtonElement>("button[data-ir]").forEach((el) => {
    el.onclick = () => {
      const ir = el.dataset.ir;
      if (editando && ir !== "rotina" && alterado) ativar(true); // saiu da edição: reagenda os avisos sozinho
      editando = ir === "rotina"; ligacao = ir === "pc"; cartoesAberto = ir === "cartoes"; menuAberto = false; aviso = null;
      if (cartoesAberto) { cartaoI = 0; virado = false; respondidos.clear(); }
      vibrar();
      desenhar(); window.scrollTo({ top: 0 });
      if (ir === "anotar") document.getElementById("texto")?.focus();
    };
  });
  document.getElementById("anotar")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const el = document.getElementById("texto") as HTMLInputElement;
    if (!el.value.trim()) return;
    sync.anotar(el.value); vibrar(); aviso = { tipo: "ok", texto: "Anotado. Vai para a Caixa de entrada do PC." }; desenhar(); sincronizar();
  });
  document.querySelectorAll<HTMLButtonElement>("button[data-casa]").forEach((el) => {
    el.onclick = () => { sync.registrar({ tipo: "casa", chave: el.dataset.casa!, op: el.dataset.op as "fiz" | "desfiz" | "adiar" }); vibrar(el.dataset.op === "fiz" ? "medium" : "light"); desenhar(); sincronizar(); };
  });
  document.getElementById("cartao")?.addEventListener("click", () => { virado = !virado; vibrar(); desenhar(); });
  document.querySelectorAll<HTMLButtonElement>("button[data-fc]").forEach((el) => {
    el.onclick = () => {
      const id = Number(el.dataset.fc), acertou = el.dataset.a === "1";
      sync.registrar({ tipo: "cartao", id, acertou }); respondidos.add(id); virado = false;
      vibrar(acertou ? "light" : "heavy"); desenhar(); sincronizar();
    };
  });
  document.getElementById("dia-todo")?.addEventListener("click", () => { diaTodo = !diaTodo; desenhar(); });
  document.getElementById("bloco")?.addEventListener("click", () => {
    const id = sync.resumo()?.aula?.id;
    if (id) { sync.registrar({ tipo: "bloco", id }); vibrar("medium"); desenhar(); sincronizar(); }
  });
  document.querySelectorAll<HTMLButtonElement>("button[data-r]").forEach((el) => {
    el.onclick = () => { sync.registrar({ tipo: "revisao", id: Number(el.dataset.r), lembrou: el.dataset.l === "1" }); vibrar(); desenhar(); sincronizar(); };
  });
  document.querySelectorAll<HTMLButtonElement>("button[data-t]").forEach((el) => {
    el.onclick = () => { sync.marcarFeita(Number(el.dataset.t)); vibrar(); desenhar(); sincronizar(); };
  });
  document.getElementById("sincronizar")?.addEventListener("click", () => {
    const v = (document.getElementById("link") as HTMLInputElement).value;
    if (!sync.linkValido(v)) { aviso = { tipo: "erro", texto: "Link inválido: ele termina em /exec?k=sua-senha." }; return desenhar(); }
    sync.salvarLink(v); ligacao = false; sincronizar(false);
  });
  document.getElementById("restaurar")?.addEventListener("click", () => { rotina = structuredClone(ROTINA_PADRAO); salvar(); aviso = { tipo: "ok", texto: "Rotina padrão de volta." }; desenhar(); });
  document.querySelectorAll<HTMLInputElement>("input[data-c]").forEach((el) => {
    el.onchange = () => {
      const r = rotina[Number(el.dataset.i)];
      if (el.dataset.c === "ativo") r.ativo = el.checked; else if (el.value) r.hora = el.value;
      salvar(); desenhar();
    };
  });
  document.querySelectorAll<HTMLButtonElement>("button[data-d]").forEach((el) => {
    el.onclick = () => {
      const r = rotina[Number(el.dataset.i)], d = Number(el.dataset.d);
      r.dias = r.dias.includes(d) ? r.dias.filter((x) => x !== d) : [...r.dias, d].sort();
      salvar(); desenhar();
    };
  });
}

desenhar();
atualizarWidget();
// Tela de abertura: o símbolo do Prumo aparece e some suave
setTimeout(() => { const a = document.getElementById("abertura"); if (a) { a.classList.add("sair"); setTimeout(() => a.remove(), 450); } }, 700);
// Liga os avisos sozinho na primeira vez (o Android pede a permissão uma vez)
if (!localStorage.getItem("prumo.ativado") || alterado) ativar(true);
sincronizar();
setInterval(() => sincronizar(), 30_000);
setInterval(limparSessaoFixa, 60_000);
limparSessaoFixa();
document.addEventListener("visibilitychange", () => { if (!document.hidden) sincronizar(); });
// Atualiza o "próximo" a cada minuto, sem atrapalhar quem está editando um horário
setInterval(() => { aplicarTema(); if (document.activeElement === document.body) desenhar(); }, 60_000);
