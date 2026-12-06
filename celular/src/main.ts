import {
  cancel, createChannel, Importance, isPermissionGranted, pending, requestPermission, Schedule, sendNotification,
} from "@tauri-apps/plugin-notification";
import { agendamentos, proximo, ROTINA_PADRAO, type ItemRotina } from "./rotina";

const CHAVE = "prumo.rotina";
const CANAL = "rotina";
const DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];

function ler(): ItemRotina[] {
  try { const v = JSON.parse(localStorage.getItem(CHAVE) ?? ""); if (Array.isArray(v)) return v; } catch { /* padrão */ }
  return structuredClone(ROTINA_PADRAO);
}
let rotina = ler();
let aviso = "";
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(rotina));

async function permitir(): Promise<boolean> {
  if (await isPermissionGranted()) return true;
  return (await requestPermission()) === "granted";
}

/** Cancela os avisos antigos e agenda de novo toda a rotina ativa. */
async function ativar() {
  try {
    if (!(await permitir())) { aviso = "Sem permissão para avisar. Libere as notificações do Prumo nas configurações do Android."; return desenhar(); }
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
    aviso = `Pronto: ${lista.length} avisos agendados. Eles tocam mesmo com o app fechado.`;
  } catch (e) { aviso = `Não deu para agendar: ${e}`; }
  desenhar();
}

async function testar() {
  if (!(await permitir())) { aviso = "Sem permissão para avisar."; return desenhar(); }
  await createChannel({ id: CANAL, name: "Rotina", importance: Importance.High, vibration: true }).catch(() => {});
  sendNotification({ channelId: CANAL, title: "Teste do Prumo", body: "Se você está vendo isto, os avisos funcionam." });
  aviso = "Aviso de teste enviado.";
  desenhar();
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function desenhar() {
  const p = proximo(rotina, new Date());
  const ativado = localStorage.getItem("prumo.ativado");
  document.getElementById("app")!.innerHTML = `
    <header><div class="marca">PRUMO</div><div class="sub">avisos da rotina</div></header>
    <section class="agora">
      <div class="eyebrow">Próximo aviso</div>
      <div class="titulo">${p ? `${p.item.hora} · ${esc(p.item.titulo)}` : "Nenhum aviso ligado"}</div>
      ${p && p.quando.toDateString() !== new Date().toDateString() ? `<div class="sub">${p.quando.toLocaleDateString("pt-BR", { weekday: "long" })}</div>` : ""}
    </section>
    <div class="botoes">
      <button id="ativar" class="primario">${ativado ? "Salvar e reagendar avisos" : "Ativar avisos"}</button>
      <button id="testar">Testar aviso</button>
    </div>
    ${aviso ? `<p class="aviso">${esc(aviso)}</p>` : ""}
    <ul>${rotina.map((r, i) => `
      <li class="${r.ativo ? "" : "off"}">
        <label class="liga"><input type="checkbox" data-i="${i}" data-c="ativo" ${r.ativo ? "checked" : ""}/></label>
        <input class="hora" type="time" value="${r.hora}" data-i="${i}" data-c="hora"/>
        <div class="corpo">
          <div class="nome">${esc(r.titulo)}</div>
          <div class="dias">${DIAS.map((d, k) => `<button class="dia ${r.dias.includes(k) ? "sim" : ""}" data-i="${i}" data-d="${k}">${d}</button>`).join("")}</div>
        </div>
      </li>`).join("")}
    </ul>
    <button id="restaurar" class="link">Voltar à rotina padrão do Prumo</button>
    <p class="nota">Mudou algo? Toque em "Salvar e reagendar avisos".</p>`;
  document.getElementById("ativar")!.onclick = ativar;
  document.getElementById("testar")!.onclick = testar;
  document.getElementById("restaurar")!.onclick = () => { rotina = structuredClone(ROTINA_PADRAO); salvar(); aviso = "Rotina padrão restaurada. Toque em reagendar."; desenhar(); };
  document.querySelectorAll<HTMLInputElement>("input[data-c]").forEach((el) => {
    el.onchange = () => {
      const r = rotina[Number(el.dataset.i)];
      if (el.dataset.c === "ativo") r.ativo = el.checked; else r.hora = el.value;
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

const css = document.createElement("style");
css.textContent = `
  :root { color-scheme: light; --tinta:#1b1f29; --papel:#f6f3ec; --dourado:#a8823f; --linha:#e3ddd0; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: system-ui, sans-serif; background: var(--papel); color: var(--tinta); padding: env(safe-area-inset-top) 16px 32px; }
  header { padding: 20px 0 12px; } .marca { letter-spacing: .3em; font-weight: 600; font-size: 20px; } .sub { color:#77705f; font-size: 13px; }
  .agora { background: var(--tinta); color: #fff; border-radius: 14px; padding: 16px; margin: 8px 0 14px; }
  .agora .titulo { font-size: 20px; margin-top: 4px; } .agora .sub { color:#c9c2b0; }
  .eyebrow { font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: #c9a463; }
  .botoes { display:flex; gap: 8px; } button { font: inherit; border: 1px solid var(--linha); background: #fff; border-radius: 10px; padding: 12px 14px; }
  .primario { flex:1; background: var(--tinta); color:#fff; border-color: var(--tinta); font-weight: 600; }
  .aviso { background:#fff8dc; border:1px solid #e7d49a; border-radius:10px; padding:10px; font-size:14px; }
  ul { list-style:none; padding:0; margin: 14px 0; } li { display:flex; gap:10px; align-items:flex-start; background:#fff; border:1px solid var(--linha); border-radius:12px; padding:10px; margin-bottom:8px; }
  li.off { opacity:.45; } .liga input { width:22px; height:22px; margin-top:6px; accent-color: var(--dourado); }
  .hora { font: inherit; font-size: 16px; border:1px solid var(--linha); border-radius:8px; padding:4px 6px; width: 108px; }
  .corpo { flex:1; min-width:0; } .nome { font-size: 15px; } .dias { display:flex; gap:4px; margin-top:6px; }
  .dia { padding: 4px 0; width: 28px; font-size: 12px; border-radius: 6px; color:#9a927f; } .dia.sim { background: var(--dourado); color:#fff; border-color: var(--dourado); }
  .link { border:0; background:none; color: var(--dourado); text-decoration: underline; padding: 6px 0; } .nota { color:#77705f; font-size: 13px; }`;
document.head.appendChild(css);
desenhar();
// Atualiza o "próximo aviso" a cada minuto, sem atrapalhar quem está editando um horário
setInterval(() => { if (document.activeElement === document.body) desenhar(); }, 60_000);
