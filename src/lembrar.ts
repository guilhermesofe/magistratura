import { useEffect, useState } from "react";

// Prumo — lembra a tela em que você estava: ao atualizar (ao-vivo), o app volta para a mesma página, não para o início.
// Fica no sessionStorage: vale enquanto a janela está aberta; ao abrir o app de novo, começa do início.
export function useLembrado<T>(chave: string, inicial: T): [T, (v: T | ((a: T) => T)) => void] {
  const k = `prumo.tela.${chave}`;
  const [v, setV] = useState<T>(() => { try { const s = sessionStorage.getItem(k); return s != null ? (JSON.parse(s) as T) : inicial; } catch { return inicial; } });
  useEffect(() => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* sem memória da tela */ } }, [k, v]);
  return [v, setV];
}

const ID = "prumo-atualizando";
/** Tela de atualização: o prumo balançando sobre o fundo escuro, com o nome em dourado. */
export function mostrarAtualizacao() {
  if (document.getElementById(ID)) return;
  const d = document.createElement("div"); d.id = ID;
  d.innerHTML = `<style>
#${ID}{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#1d242b,#0e1215);color:#e8e2d0;font-family:Georgia,serif;transition:opacity .6s}
#${ID} .c{display:flex;flex-direction:column;align-items:center;gap:14px}
#${ID} img{width:72px;height:72px;filter:drop-shadow(0 6px 18px rgba(212,175,55,.35));animation:pr-res 2.4s ease-in-out infinite}
#${ID} h1{margin:0;font-weight:normal;font-size:40px;letter-spacing:.06em;color:#d4af37}
#${ID} .f{position:relative;height:70px;width:2px}
#${ID} .l{position:absolute;left:0;top:0;width:2px;height:70px;background:linear-gradient(#d4af37,#9a7d22);transform-origin:top center;animation:pr-bal 1.6s ease-in-out infinite}
#${ID} .l:after{content:"";position:absolute;left:-7px;bottom:-14px;width:16px;height:16px;background:#d4af37;clip-path:polygon(50% 100%,0 0,100% 0);}
#${ID} p{margin:6px 0 0;font:13px/1.4 "Segoe UI",system-ui,sans-serif;color:#9aa4b2;letter-spacing:.08em}
@keyframes pr-bal{0%,100%{transform:rotate(14deg)}50%{transform:rotate(-14deg)}}
@keyframes pr-res{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.06);opacity:.85}}
</style><div class="c"><img src="/icone.png" alt=""><h1>Prumo</h1><div class="f"><div class="l"></div></div><p>ATUALIZANDO…</p></div>`;
  document.body.appendChild(d);
}
export function esconderAtualizacao() {
  const d = document.getElementById(ID); if (!d) return;
  d.style.opacity = "0"; setTimeout(() => d.remove(), 650);
}
