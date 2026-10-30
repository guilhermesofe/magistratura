import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { salvarAudio } from "./db";

export interface Gravado { blob: Blob; segundos: number }

/** Microfone: começar, parar (devolve o áudio e a duração medida) e o tempo decorrido. */
export function useGravador(onErro: (e: string) => void) {
  const [gravando, setGravando] = useState(false);
  const [decorrido, setDecorrido] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const inicio = useRef(0);
  const fim = useRef<((g: Gravado) => void) | null>(null);
  useEffect(() => {
    if (!gravando) return;
    const t = setInterval(() => setDecorrido(Math.round((Date.now() - inicio.current) / 1000)), 500);
    return () => clearInterval(t);
  }, [gravando]);

  async function comecar(aoTerminar: (g: Gravado) => void) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const partes: Blob[] = [];
      r.ondataavailable = (e) => partes.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        fim.current?.({ blob: new Blob(partes, { type: "audio/webm" }), segundos: (Date.now() - inicio.current) / 1000 });
      };
      fim.current = aoTerminar;
      inicio.current = Date.now();
      setDecorrido(0);
      r.start();
      rec.current = r;
      setGravando(true);
    } catch (e) {
      onErro(`Não foi possível usar o microfone: ${e}`);
    }
  }
  function parar() { rec.current?.stop(); setGravando(false); }
  return { gravando, decorrido, comecar, parar };
}

/** Grava o áudio na biblioteca local e devolve o nome do arquivo. */
export const guardarAudio = async (b: Blob) => salvarAudio(new Uint8Array(await b.arrayBuffer()));

/** URL tocável de um áudio guardado na biblioteca. */
export async function urlDoAudio(nome: string): Promise<string> {
  const bytes = await invoke<ArrayBuffer>("ler_pdf", { nome });
  return URL.createObjectURL(new Blob([bytes], { type: "audio/webm" }));
}

export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
