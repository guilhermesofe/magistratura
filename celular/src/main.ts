import "@fontsource-variable/newsreader";
import "@fontsource-variable/instrument-sans";
import "./estilo.css";
import {
  cancel, createChannel, Importance, isPermissionGranted, pending, requestPermission, Schedule, sendNotification,
} from "@tauri-apps/plugin-notification";
import { agendamentos, proximo, ROTINA_PADRAO, type ItemRotina } from "./rotina";
import * as sync from "./sync";

const CHAVE = "prumo.rotina";
const CANAL = "rotina";
const DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];
const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

// Quando a rotina padrão do Prumo muda, o celular pega a nova sozinho (sobe este número)
const VERSAO_ROTINA = "4";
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
    for (const a of lista) {
      sendNotification({
        id: a.id, channelId: CANAL, title: a.titulo, body: `Prumo · ${String(a.hora).padStart(2, "0")}:${String(a.minuto).padStart(2, "0")}`,
        schedule: Schedule.interval(a.weekday ? { weekday: a.weekday, hour: a.hora, minute: a.minuto, second: 0 } : { hour: a.hora, minute: a.minuto, second: 0 }, true),
      });
    }
    localStorage.setItem("prumo.ativado", new Date().toISOString());
    alterado = false;
    if (!silencioso) aviso = { tipo: "ok", texto: `${lista.length} avisos agendados.` };
  } catch (e) { aviso = { tipo: "erro", texto: `Não deu para agendar: ${e}` }; }
  desenhar();
}


let sincronizando = false;
async function sincronizar(silencioso = true) {
  if (!sync.linkValido(sync.link()) || sincronizando) return;
  sincronizando = true;
  try { await sync.sincronizar(); if (!silencioso) aviso = { tipo: "ok", texto: "Sincronizado com o PC." }; }
  catch (e) { if (!silencioso) aviso = { tipo: "erro", texto: `Não sincronizou: ${e instanceof Error ? e.message : e}` }; }
  sincronizando = false;
  if (!editando && (document.activeElement === document.body || !silencioso)) desenhar();
}
const DATA_CURTA = (d: string) => { const [, m, dd] = d.split("-"); return `${dd}/${m}`; };
function painelPc() {
  const pc = sync.resumo(), feitas = new Set(sync.feitas()), fila = sync.pendentes();
  const tarefas = (pc?.tarefas ?? []).filter((t) => !feitas.has(t.id));
  const caixa = `
    <section class="periodo"><h2>Anotar rápido</h2>
      <form id="anotar" class="anotar"><input id="texto" placeholder="O que veio à cabeça?" autocomplete="off"/><button>Anotar</button></form>
      ${fila.length ? `<p class="fila">${fila.length} esperando o PC</p>` : ""}
    </section>`;
  if (!pc) return caixa;
  return `
    ${pc.aula ? `<section class="cartao">
      <div class="rot">Aula do G7 · ${esc(pc.aula.curso)}</div>
      <div class="tit">${esc(pc.aula.materia)} · Aula ${pc.aula.aula}</div>
      <div class="sub">${esc(pc.aula.titulo)}</div>
      <div class="barras">${[0, 1, 2, 3, 4].map((k) => `<span class="${k < pc.aula!.blocos ? "sim" : ""}"></span>`).join("")}</div>
    </section>` : ""}
    ${pc.revisoes.length ? `<section class="periodo"><h2>Revisões de hoje · ${pc.revisoes.length}</h2><ul>${pc.revisoes.slice(0, 5).map((r) => `<li class="item"><div class="corpo"><div class="nome">${esc(r)}</div></div></li>`).join("")}</ul></section>` : ""}
    ${tarefas.length ? `<section class="periodo"><h2>Tarefas</h2><ul>${tarefas.map((t) => `<li class="item"><button class="marcar" data-t="${t.id}" aria-label="Feita"></button><div class="corpo"><div class="nome">${esc(t.titulo)}</div><div class="extra">${t.minutos} min${t.data ? ` · ${DATA_CURTA(t.data)}` : ""}</div></div></li>`).join("")}</ul></section>` : ""}
    ${pc.compromissos.length ? `<section class="periodo"><h2>Compromissos</h2><ul>${pc.compromissos.slice(0, 4).map((c) => `<li class="item"><div class="hora">${DATA_CURTA(c.data)}</div><div class="corpo"><div class="nome">${esc(c.titulo)}</div>${c.hora || c.local ? `<div class="extra">${[c.hora, c.local].filter(Boolean).map((x) => esc(x!)).join(" · ")}</div>` : ""}</div></li>`).join("")}</ul></section>` : ""}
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

function gaveta() {
  if (!menuAberto) return "";
  const tela = editando ? "rotina" : ligacao ? "pc" : "hoje";
  const item = (id: string, rotulo: string, icone: string) =>
    `<button data-ir="${id}" class="gav-item ${tela === id ? "atual" : ""}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icone}</svg>${rotulo}</button>`;
  return `<div id="fundo" class="gav-fundo"></div>
    <nav class="gaveta">
      <div class="gav-topo">Prumo</div>
      ${item("hoje", "Hoje", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}
      ${item("anotar", "Anotar rápido", '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')}
      ${item("rotina", "Editar rotina e avisos", '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>')}
      ${item("pc", "Ligação com o PC", '<rect x="2" y="4" width="14" height="10" rx="1.5"/><path d="M6 18h6M9 14v4"/><rect x="18" y="8" width="4" height="10" rx="1"/>')}
    </nav>`;
}

function desenhar() {
  const agora = new Date();
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();
  const p = proximo(rotina, agora);
  const ativado = !!localStorage.getItem("prumo.ativado");
  const lista = rotina.map((r, i) => ({ r, i })).filter(({ r }) => editando || (r.ativo && r.dias.includes(agora.getDay())))
    .sort((a, b) => min(a.r.hora) - min(b.r.hora));
  const data = agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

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
    <header class="topo">
      <div class="marca">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="15.2" y="5" width="1.6" height="12" fill="currentColor"/><path d="M12.3 17 L19.7 17 L16 26 Z" fill="currentColor"/></svg>
        <div><div class="logo">Prumo</div><div class="lema">estudo e vida</div></div>
      </div>
      <button id="menu" class="menu-bt" aria-label="Menu"><span></span><span></span><span></span></button>
    </header>

    ${ligacao ? `
      <section class="intro"><h1>Ligação com o PC</h1></section>
      <section class="periodo"><input id="link" class="link" value="${esc(sync.link())}" placeholder="Link da ponte do Drive (…/exec?k=…)"/>
        <button id="sincronizar" class="restaurar">Salvar e sincronizar</button>
        <p class="fila">${localStorage.getItem("prumo.sync.ultimo") ? `Última sincronização: ${new Date(localStorage.getItem("prumo.sync.ultimo")!).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}` : "Ainda não sincronizou."}</p></section>
      <div class="espaco"></div>
      ${gaveta()}` : editando ? `
      <section class="intro"><h1>Sua rotina</h1></section>` : `
      <section class="intro">
        <div class="data">${esc(data)}</div>
        <h1>${saudacao(agora.getHours())}.</h1>
      </section>
      <section class="destaque">
        <div class="rotulo"><span class="pulso"></span>${p ? `Próximo · ${falta(p.quando, agora)}` : "Nenhum aviso ligado"}</div>
        ${p ? `<div class="grande">${p.item.hora}</div><div class="oque">${esc(partes(p.item.titulo).nome)}</div>` : `<div class="oque">Ligue os avisos em Editar.</div>`}
        <div class="estado ${ativado && !alterado ? "ligado" : ""}">${ativado && !alterado ? "Avisos ligados" : "Ligando os avisos…"}</div>
      </section>`}

    ${ligacao ? "" : `${aviso ? `<div class="toast ${aviso.tipo}">${esc(aviso.texto)}</div>` : ""}
    ${editando ? "" : painelPc()}
    ${editando ? "" : `<h2 class="secao">Rotina de hoje</h2>`}

    ${PERIODOS.map((per) => {
      const itens = lista.filter(({ r }) => min(r.hora) >= per.de && min(r.hora) < per.ate);
      return itens.length ? `<section class="periodo"><h2>${per.nome}</h2><ul>${itens.map(linha).join("")}</ul></section>` : "";
    }).join("")}
    ${!editando && lista.length === 0 ? `<p class="vazio">Nada para hoje.</p>` : ""}
    ${editando ? `<button id="restaurar" class="restaurar">Voltar à rotina padrão do Prumo</button>` : ""}
    <div class="espaco"></div>
    ${gaveta()}`}
`;

  document.getElementById("menu")!.onclick = () => { menuAberto = true; desenhar(); };
  document.getElementById("fundo")?.addEventListener("click", () => { menuAberto = false; desenhar(); });
  document.querySelectorAll<HTMLButtonElement>("button[data-ir]").forEach((el) => {
    el.onclick = () => {
      const ir = el.dataset.ir;
      if (editando && ir !== "rotina" && alterado) ativar(true); // saiu da edição: reagenda os avisos sozinho
      editando = ir === "rotina"; ligacao = ir === "pc"; menuAberto = false; aviso = null;
      desenhar(); window.scrollTo({ top: 0 });
      if (ir === "anotar") document.getElementById("texto")?.focus();
    };
  });
  document.getElementById("anotar")?.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const el = document.getElementById("texto") as HTMLInputElement;
    if (!el.value.trim()) return;
    sync.anotar(el.value); aviso = { tipo: "ok", texto: "Anotado. Vai para a Caixa de entrada do PC." }; desenhar(); sincronizar();
  });
  document.querySelectorAll<HTMLButtonElement>("button[data-t]").forEach((el) => {
    el.onclick = () => { sync.marcarFeita(Number(el.dataset.t)); desenhar(); sincronizar(); };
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
// Liga os avisos sozinho na primeira vez (o Android pede a permissão uma vez)
if (!localStorage.getItem("prumo.ativado") || alterado) ativar(true);
sincronizar();
setInterval(() => sincronizar(), 2 * 60_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) sincronizar(); });
// Atualiza o "próximo" a cada minuto, sem atrapalhar quem está editando um horário
setInterval(() => { if (document.activeElement === document.body) desenhar(); }, 60_000);
