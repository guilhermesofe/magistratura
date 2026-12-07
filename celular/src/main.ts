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

function ler(): ItemRotina[] {
  try { const v = JSON.parse(localStorage.getItem(CHAVE) ?? ""); if (Array.isArray(v)) return v; } catch { /* padrão */ }
  return structuredClone(ROTINA_PADRAO);
}
let rotina = ler();
let editando = false;
let alterado = false;
let aviso: { tipo: "ok" | "erro"; texto: string } | null = null;
const salvar = () => { localStorage.setItem(CHAVE, JSON.stringify(rotina)); alterado = true; };

async function permitir(): Promise<boolean> {
  if (await isPermissionGranted()) return true;
  return (await requestPermission()) === "granted";
}

/** Cancela os avisos antigos e agenda de novo toda a rotina ativa. */
async function ativar() {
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
    aviso = { tipo: "ok", texto: `${lista.length} avisos agendados. Tocam mesmo com o app fechado.` };
  } catch (e) { aviso = { tipo: "erro", texto: `Não deu para agendar: ${e}` }; }
  desenhar();
}

async function testar() {
  try {
    if (!(await permitir())) { aviso = { tipo: "erro", texto: "O Android não deixou avisar." }; return desenhar(); }
    await createChannel({ id: CANAL, name: "Rotina", importance: Importance.High, vibration: true }).catch(() => {});
    sendNotification({ channelId: CANAL, title: "Teste do Prumo", body: "Se você está vendo isto, os avisos funcionam." });
    aviso = { tipo: "ok", texto: "Aviso de teste enviado." };
  } catch (e) { aviso = { tipo: "erro", texto: String(e) }; }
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
      <button id="editar" class="editar">${editando ? "Pronto" : "Editar"}</button>
    </header>

    ${editando ? `
      <section class="intro"><h1>Sua rotina</h1></section>` : `
      <section class="intro">
        <div class="data">${esc(data)}</div>
        <h1>${saudacao(agora.getHours())}.</h1>
      </section>
      <section class="destaque">
        <div class="rotulo"><span class="pulso"></span>${p ? `Próximo · ${falta(p.quando, agora)}` : "Nenhum aviso ligado"}</div>
        ${p ? `<div class="grande">${p.item.hora}</div><div class="oque">${esc(partes(p.item.titulo).nome)}</div>` : `<div class="oque">Ligue os avisos em Editar.</div>`}
        <div class="estado ${ativado && !alterado ? "ligado" : ""}">${ativado && !alterado ? "Avisos ligados no celular" : alterado ? "Há mudanças: toque em Salvar avisos" : "Avisos ainda não ativados"}</div>
      </section>`}

    ${aviso ? `<div class="toast ${aviso.tipo}">${esc(aviso.texto)}</div>` : ""}
    ${editando ? "" : painelPc()}
    ${editando ? "" : `<h2 class="secao">Rotina de hoje</h2>`}

    ${PERIODOS.map((per) => {
      const itens = lista.filter(({ r }) => min(r.hora) >= per.de && min(r.hora) < per.ate);
      return itens.length ? `<section class="periodo"><h2>${per.nome}</h2><ul>${itens.map(linha).join("")}</ul></section>` : "";
    }).join("")}
    ${!editando && lista.length === 0 ? `<p class="vazio">Nada para hoje.</p>` : ""}
    ${editando ? `<section class="periodo"><h2>Ligação com o PC</h2><input id="link" class="link" value="${esc(sync.link())}" placeholder="Link da ponte do Drive (…/exec?k=…)"/><button id="sincronizar" class="restaurar">Salvar e sincronizar</button></section>` : ""}
    ${editando ? `<button id="restaurar" class="restaurar">Voltar à rotina padrão do Prumo</button>` : ""}
    <div class="espaco"></div>

    <nav class="barra">
      <button id="testar" class="sec">Testar</button>
      <button id="ativar" class="pri">${ativado ? (alterado ? "Salvar avisos" : "Reagendar avisos") : "Ativar avisos"}</button>
    </nav>`;

  document.getElementById("ativar")!.onclick = ativar;
  document.getElementById("testar")!.onclick = testar;
  document.getElementById("editar")!.onclick = () => { editando = !editando; aviso = null; desenhar(); window.scrollTo({ top: 0 }); };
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
    sync.salvarLink(v); editando = false; sincronizar(false);
  });
  document.getElementById("restaurar")?.addEventListener("click", () => { rotina = structuredClone(ROTINA_PADRAO); salvar(); aviso = { tipo: "ok", texto: "Rotina padrão de volta. Toque em Salvar avisos." }; desenhar(); });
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
sincronizar();
setInterval(() => sincronizar(), 2 * 60_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) sincronizar(); });
// Atualiza o "próximo" a cada minuto, sem atrapalhar quem está editando um horário
setInterval(() => { if (document.activeElement === document.body) desenhar(); }, 60_000);
