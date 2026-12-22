// A galeria não pertence à apostila: ela mora aqui, num só lugar, e cada apostila aberta só empresta a vaga ao lado.
// Assim, andar até outra sala troca a apostila sem desmontar nem refazer a galeria (era isso que travava).
import { useState, useSyncExternalStore, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import GaleriaPorDentro from "./GaleriaPorDentro";

export type PropsDaGaleria = ComponentProps<typeof GaleriaPorDentro>;
export interface Casa { no: HTMLDivElement; props: PropsDaGaleria | null; por: (p: PropsDaGaleria | null) => void; ouvir: (f: () => void) => () => void }

export function useCasaDaGaleria(): Casa {
  return useState<Casa>(() => {
    const no = document.createElement("div"), ouvintes = new Set<() => void>(); no.className = "h-full w-full";
    const casa: Casa = { no, props: null, por: (p) => { if (p === casa.props) return; casa.props = p; ouvintes.forEach((f) => f()); }, ouvir: (f) => { ouvintes.add(f); return () => ouvintes.delete(f); } };
    return casa;
  })[0];
}
export function GaleriaViva({ casa }: { casa: Casa }) {
  const props = useSyncExternalStore(casa.ouvir, () => casa.props);
  return props && createPortal(<GaleriaPorDentro {...props} />, casa.no);
}
