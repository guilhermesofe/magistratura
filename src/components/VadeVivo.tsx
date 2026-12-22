// O Vade Mecum ao lado não pertence à apostila: mora aqui, e cada apostila aberta só empresta o lugar.
// Assim, ao trocar de sala, ele continua na mesma lei, no mesmo ponto da leitura e com a mesma busca.
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import VadeMecum from "./VadeMecum";

export interface CasaDoVade { no: HTMLDivElement; /** onde estava cada parte que rola */ rolagens: Map<Element, number> }
export function useCasaDoVade(): CasaDoVade {
  return useState<CasaDoVade>(() => {
    const no = document.createElement("div"), rolagens = new Map<Element, number>(); no.className = "h-full w-full";
    no.addEventListener("scroll", (e) => { const el = e.target as Element; if (no.isConnected) rolagens.set(el, el.scrollTop); }, { capture: true, passive: true });
    return { no, rolagens };
  })[0];
}
export const VadeVivo = ({ casa }: { casa: CasaDoVade }) => createPortal(<VadeMecum embutido />, casa.no);
/** O lugar do Vade Mecum na tela. Mudar de lugar zera a rolagem no navegador: ela volta aqui. */
export function VagaDoVade({ casa }: { casa: CasaDoVade }) {
  const vaga = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!vaga.current || casa.no.parentElement === vaga.current) return;
    const antes = [...casa.rolagens]; vaga.current.appendChild(casa.no); casa.rolagens.clear();
    for (const [el, y] of antes) if (casa.no.contains(el)) { el.scrollTop = y; casa.rolagens.set(el, y); }
  }, [casa]);
  return <div ref={vaga} className="h-full" />;
}
