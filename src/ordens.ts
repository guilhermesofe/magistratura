/** O que fazer agora: o Prumo decide pela hora e pelo dia da semana (menos escolhas). */
export type Foco = "manha" | "aula" | "ciclo" | "ideias" | "trabalho" | "livre" | "simulado" | "prova" | "revisoes" | "palacio" | "casa" | "obra" | "folga" | "telas" | "dormir";

export interface Ordem { foco: Foco; ordem: string; detalhe: string; ate: string }

const h = (hh: number, mm = 0) => hh * 60 + mm;

/** dia: 0 = domingo … 6 = sábado. temAula: há aula nova neste dia. */
export function ordemDoMomento(min: number, dia: number, temAula: boolean): Ordem {
  const util = dia >= 1 && dia <= 5;
  if (min < h(5)) return { foco: "dormir", ordem: "Vá dormir agora.", detalhe: "O sono é quando a memória se fixa. Amanhã continua.", ate: "" };
  if (min < h(9)) return { foco: "manha", ordem: "Tome o remédio e o café.", detalhe: "Remédio e café às 8h30. Às 9h começa a manhã de estudo.", ate: "09h00" };
  if (!temAula) {
    // Domingo: dia de recuperar (termina o que atrasou, revisa o Intensivo I, descansa)
    if (min < h(12)) return { foco: "ciclo", ordem: "Revise as aulas do Intensivo I.", detalhe: "Dia de recuperar: primeiro o que atrasou na semana.", ate: "12h00" };
    if (min < h(18)) return { foco: "folga", ordem: "Tarde livre.", detalhe: "Às 18h, prova escrita.", ate: "18h00" };
    if (min < h(18, 30)) return { foco: "prova", ordem: "Faça a prova escrita.", detalhe: "Uma questão discursiva, sem colar, contra o relógio.", ate: "18h30" };
    if (min < h(20)) return { foco: "revisoes", ordem: "Faça as revisões do dia.", detalhe: "10 min de jogo com o conteúdo do dia, as aulas do ciclo e o Caderno de erros.", ate: "20h00" };
  } else {
    // Aula nova: leitura da apostila e, logo depois, as questões sobre ela
    if (min < h(10, 40)) return { foco: "aula", ordem: "Leia a apostila da aula de hoje.", detalhe: "Depois da leitura, as questões sobre o que você leu.", ate: "10h40" };
    if (min < h(10, 55)) return { foco: "ideias", ordem: "Anote 3 ideias da aula de hoje.", detalhe: "Sem olhar: as 3 coisas mais importantes que você aprendeu.", ate: "10h55" };
    if (min < h(11, 25)) return { foco: "prova", ordem: "Faça a prova escrita.", detalhe: "Uma questão discursiva, sem colar, contra o relógio.", ate: "11h25" };
    if (dia === 6) {
      if (min < h(14)) return { foco: "livre", ordem: "Almoce e descanse.", detalhe: "À tarde tem simulado.", ate: "14h00" };
      if (min < h(18)) return { foco: "simulado", ordem: "Faça o simulado do G7.", detalhe: "Como na prova: sem consulta e cronometrado. Erros vão para o Caderno de erros.", ate: "18h00" };
    } else if (util) {
      if (min < h(13)) return { foco: "livre", ordem: "Almoce.", detalhe: "Às 13h, trabalho.", ate: "13h00" };
      if (min < h(18)) return { foco: "trabalho", ordem: "Trabalho na Prefeitura.", detalhe: "Estudo volta às 18h15.", ate: "18h00" };
    } else if (min < h(18)) return { foco: "folga", ordem: "Tarde livre.", detalhe: "Às 18h15, termine a leitura e as questões, se faltar.", ate: "18h00" };
    if (min < h(18, 15)) return { foco: "livre", ordem: "Lanche e pausa.", detalhe: "Às 18h15, termine a leitura e as questões, se faltar.", ate: "18h15" };
    if (min < h(19, 20)) return { foco: "aula", ordem: "Termine a aula de hoje.", detalhe: "Leitura da apostila e questões sobre ela.", ate: "19h20" };
    if (min < h(20)) return { foco: "revisoes", ordem: "Faça as revisões do dia.", detalhe: "10 min de jogo com o conteúdo do dia, as aulas do ciclo e o Caderno de erros.", ate: "20h00" };
  }
  if (min < h(20, 45)) return { foco: "casa", ordem: "Cuide do Jimmy e da casa.", detalhe: "A tarefa de hoje está no Dia a dia.", ate: "20h45" };
  if (min < h(22, 15)) return { foco: "palacio", ordem: "Palácio da memória: percorrer e construir.", detalhe: "10 min percorrendo a galeria de ontem e as da revisão; depois construa a próxima aula.", ate: "22h15" };
  if (min < h(22, 30)) return { foco: "folga", ordem: "Descanse.", detalhe: "Às 22h30, desligue as telas.", ate: "22h30" };
  return { foco: "telas", ordem: "Desligue as telas.", detalhe: "Meia-noite: dormir.", ate: "00h00" };
}

/** Horários que nunca são trocados por pendência: dormir, telas, manhã (remédio/café) e o trabalho na Prefeitura. */
const INTOCAVEIS: Foco[] = ["dormir", "telas", "manha", "trabalho", "simulado"];

/**
 * Aula e revisão vêm antes de tudo: enquanto a aula de hoje não terminar, ela é a ordem (qualquer horário);
 * depois, as revisões pendentes. Só então o app passa para o que o relógio manda.
 */
export function comPendencias(o: Ordem, p: { aula: boolean; revisao: boolean }): Ordem {
  if (INTOCAVEIS.includes(o.foco)) return o;
  if (p.aula && o.foco !== "aula")
    return { foco: "aula", ordem: "Termine a aula de hoje.", detalhe: "Ela vem antes de tudo: leia a apostila e depois faça as questões sobre ela.", ate: "" };
  if (!p.aula && p.revisao && !["aula", "revisoes", "ciclo"].includes(o.foco))
    return { foco: "revisoes", ordem: "Faça as revisões pendentes.", detalhe: "Vêm antes do resto: primeiro as aulas do ciclo, depois o Caderno de erros.", ate: "" };
  return o;
}
