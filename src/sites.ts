import { invoke } from "@tauri-apps/api/core";
import type { ItemFila } from "./db";

export type IdSite = "dizer" | "qconcursos" | "g7";

export const SITES: Record<IdSite, { nome: string; inicio: string; dominio: string }> = {
  dizer: { nome: "Buscador Dizer o Direito", inicio: "https://www.buscadordizerodireito.com.br/", dominio: "dizerodireito.com.br" },
  qconcursos: { nome: "Qconcursos", inicio: "https://www.qconcursos.com/questoes-de-concursos/questoes", dominio: "qconcursos.com" },
  g7: { nome: "G7 Jurídico", inicio: "https://www.g7juridico.com.br/", dominio: "g7juridico.com.br" },
};

/** Tema da aula sem o prefixo "Aula 07 · ", para usar como termo de busca. */
export function temaDaAula(titulo: string): string {
  return titulo.replace(/^Aula\s+\S+\s*·\s*/i, "").replace(/\s*\([^)]*\)\s*$/, "").trim();
}

/** Monta o link de busca a partir de um modelo com {termo}. */
export function aplicarModelo(modelo: string, termo: string): string {
  return modelo.replace(/\{termo\}/g, encodeURIComponent(termo));
}

/**
 * Para onde ir ao clicar no atalho: o filtro guardado na matéria; senão,
 * o modelo de busca com o tema da aula; senão, a página inicial do site.
 */
export function destino(site: IdSite, item: ItemFila, modelo: string | null): string {
  const guardado = site === "qconcursos" ? item.link_qconcursos : site === "dizer" ? item.link_dizer : item.link_g7;
  if (guardado) return guardado;
  if (modelo) return aplicarModelo(modelo, temaDaAula(item.titulo));
  return SITES[site].inicio;
}

export const abrirSite = (id: IdSite, url: string) => invoke("abrir_site", { id, url });
export const enderecoDoSite = (id: IdSite) => invoke<string | null>("endereco_do_site", { id });
export const salvarCredencial = (id: IdSite, usuario: string, senha: string) =>
  invoke("salvar_credencial", { id, usuario, senha });
export const apagarCredencial = (id: IdSite) => invoke("apagar_credencial", { id });
export const usuarioSalvo = (id: IdSite) => invoke<string | null>("usuario_salvo", { id });
