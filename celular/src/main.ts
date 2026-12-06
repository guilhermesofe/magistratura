import "@fontsource-variable/newsreader";
import "@fontsource-variable/instrument-sans";
import "./estilo.css";
import {
  cancel, createChannel, Importance, isPermissionGranted, pending, requestPermission, Schedule, sendNotification,
} from "@tauri-apps/plugin-notification";
import { agendamentos, proximo, ROTINA_PADRAO, type ItemRotina } from "./rotina";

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
      <section class="intro"><h1>Sua rotina</h1><p>Toque na hora para mudar, nos dias para escolher quando avisa, e na chave para ligar ou desligar.</p></section>` : `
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

    ${PERIODOS.map((per) => {
      const itens = lista.filter(({ r }) => min(r.hora) >= per.de && min(r.hora) < per.ate);
      return itens.length ? `<section class="periodo"><h2>${per.nome}</h2><ul>${itens.map(linha).join("")}</ul></section>` : "";
    }).join("")}
    ${!editando && lista.length === 0 ? `<p class="vazio">Nada para hoje.</p>` : ""}
    ${editando ? `<button id="restaurar" class="restaurar">Voltar à rotina padrão do Prumo</button>` : ""}
    <div class="espaco"></div>

    <nav class="barra">
      <button id="testar" class="sec">Testar</button>
      <button id="ativar" class="pri">${ativado ? (alterado ? "Salvar avisos" : "Reagendar avisos") : "Ativar avisos"}</button>
    </nav>`;

  document.getElementById("ativar")!.onclick = ativar;
  document.getElementById("testar")!.onclick = testar;
  document.getElementById("editar")!.onclick = () => { editando = !editando; aviso = null; desenhar(); window.scrollTo({ top: 0 }); };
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
// Atualiza o "próximo" a cada minuto, sem atrapalhar quem está editando um horário
setInterval(() => { if (document.activeElement === document.body) desenhar(); }, 60_000);
