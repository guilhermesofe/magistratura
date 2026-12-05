// Prumo — ortografia pela ponte com o Rust (dicionário pt-BR offline). Fora do app (prévia/testes) não acusa nada.
import { invoke } from "@tauri-apps/api/core";
import type { Aviso } from "./portugues";

/** Latim e siglas comuns em provas: não são erro. */
const LIVRES = new Set(("iuris tantum jure et de habeas corpus data writ stare decisis erga omnes ex nunc tunc inter partes mandamus amicus curiae caput " +
  "sui generis lato stricto sensu post mortem bis in idem pro reo societate quorum ratio decidendi obiter dictum dictum res judicata iudicata " +
  "pacta sunt servanda rebus sic stantibus lex mitior favor rei ultra petita extra citra mens legis legislatoris venire contra factum proprium " +
  "jus ius vacatio leading case overruling distinguishing judicial review common law civil law check balances welfare state bill rights act " +
  "charter magna carta charta petition settlement loas bpc resp agrg agint rcl adi adc adpf ado mi hc ms rhc rms dje dj p.u. cjf enunciado " +
  "art arts inc incs al ss par cf cc cpc cp cpp ctn clt cdc eca nº n stf stj tst tse trf tj tjsp ministro min rel neoconstitucionalismo concepcionista natalista comoriência comoriente nascituro natimorto neomorto").split(/\s+/));

const tira = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

export async function revisarOrtografia(texto: string): Promise<Aviso[]> {
  const palavras = [...new Set(texto.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? [])]
    .filter((p) => p.length > 1 && !LIVRES.has(p.toLowerCase()) && p !== p.toUpperCase());
  let erradas: [string, string[]][] = [];
  try { erradas = (await invoke<[string, string[]][] | null>("ortografia", { palavras })) ?? []; } catch { return []; }
  return erradas
    .filter(([p]) => !LIVRES.has(p.toLowerCase()))
    // Nome próprio (maiúscula) só é erro se a sugestão for a mesma palavra com acento: "Constituicao" → "Constituição"
    .filter(([p, s]) => p[0] === p[0].toLowerCase() || s.some((x) => tira(x) === tira(p)))
    .map(([p, s]) => ({ trecho: p, dica: s.length ? `Ortografia: o certo é "${s[0]}"${s.length > 1 ? ` (ou ${s.slice(1).map((x) => `"${x}"`).join(", ")})` : ""}.` : "Palavra não encontrada no dicionário." }));
}
