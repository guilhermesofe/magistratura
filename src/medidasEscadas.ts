/** MEDIDAS DE ESCADA E DESNÍVEL DE CADA SALA, para os bichos reconhecerem (usuário, 29/12: "sempre que fizer sala nova, deverá medir").
 *  REGRA: toda sala nova (estilo novo) entra AQUI, plana ou com escada/rampa, com as medidas. O teste `medidasEscadas.test.ts` falha se faltar.
 *  Medidas tiradas de duas fontes: (1) constantes das escadas (`ESCADA`, `ESC`, `escadaNaRocha`); (2) varredura do piso físico de cada sala (`pisoTributario`/`pisoNogueira`, passo de 0,2 m).
 *  O bicho NÃO lê esta tabela: ele mede o degrau do terreno na hora (`Terreno.degrau`, bloco "na escada, o passo mede DOIS degraus" em `companheiro.ts`); a tabela é o mapa de onde há o que medir e para conferir. */
export type MedidaEscada =
  | { tipo: "plano"; nota?: string }
  | { tipo: "rampa"; grausMax: number; caixa: [number, number, number, number]; nota?: string }
  | { tipo: "degraus"; degraus: number; fundo: number; altura: number; largura: number; grausMax?: number; nota?: string };

/** Estilos de sala de piso plano (sem escada nem rampa). Pedestais, plintos, esculturas e obras NÃO são só barreiras: o bicho SOBE neles (poleiros, `acharPoleiros`; usuário, 29/12): o gato em tudo o que alcança, a lebre até `ALCANCE_LEBRE` (0,9 m). */
export const PLANAS = [
  // Constitucional (e as formas planas)
  "sanca", "claraboia", "lisa", "pilares", "divisoria", "janelas", "vidro", "zenital", "ripado", "oculo", "caixotoes", "plintos", "nichos", "translucidas", "arcadas", "cubo", "espelho", "fenda", "shed", "oceano", "noturna", "onda",
  // Tributário e Administrativo sem desnível
  "nascente", "canais", "portico", "espera", "incidencia", "colunata", "cupula", "nichosluz", "jardim", "arquivo", "crepusculo",
] as const;

/** a escada da sala Empresarial (16 degraus: `ESCADA` em salasForma.ts) */
const EMPRESARIAL: MedidaEscada = { tipo: "degraus", degraus: 16, fundo: 0.2875, altura: 0.1719, largura: 2.2, grausMax: 31, nota: "escada no chão no fim da sala (e a que sobe da anterior); corredor curto de 3,2 m embaixo" };
export const SALAS_COM_ESCADA_EMPRESARIAL = ["elipse", "rotunda", "recortes", "octogono", "espiral", "crescente", "bloco", "trevo", "onda", "triangulo"] as const;

export const MEDIDAS_ESCADAS: Record<string, MedidaEscada> = {
  ...Object.fromEntries(PLANAS.map((e) => [e, { tipo: "plano" } as MedidaEscada])),
  // Empresarial: todas têm a mesma escada (exceto a "onda", que é plana por estilo e fica na lista acima se não tiver `esc`; aqui vale a escada)
  ...Object.fromEntries(SALAS_COM_ESCADA_EMPRESARIAL.map((e) => [e, EMPRESARIAL])),
  // Tributário / Civil / Administrativo (varredura do piso físico; o degrau de verdade é medido do desenho, na hora)
  fortaleza: { tipo: "degraus", degraus: 24, fundo: 0.325, altura: 0.2, largura: 2.2, grausMax: 32, nota: "escada reta em 2 lances de 12 degraus com patamar no meio, sobe ao mezanino a 4,8 m; piso físico = rampa lisa" },
  patio: { tipo: "rampa", grausMax: 20, caixa: [-6.2, 6.2, -16.4, -7.4] },
  recinto: { tipo: "rampa", grausMax: 9, caixa: [-0.8, 0.8, -7.8, -6.2] },
  vozes: { tipo: "rampa", grausMax: 49, caixa: [4.6, 8.4, -27.4, -5.4], nota: "rampa só para quem visita; para os bichos são 3 degraus altos de 0,42 m por 1,2 m de fundo (`arquibancadaReal`)" },
  solidariedade: { tipo: "rampa", grausMax: 21, caixa: [-3, 2.8, -27.4, -2], nota: "piso a -0,6 m" },
  nascimento: { tipo: "rampa", grausMax: 31, caixa: [-13, -9.6, -20.8, -16.4] },
  capacidade: { tipo: "rampa", grausMax: 20, caixa: [-8.4, 2.6, -24.2, -9.2] },
  mezanino: { tipo: "rampa", grausMax: 43, caixa: [-3.4, -1.4, -15, -7.2] },
  plenario: { tipo: "rampa", grausMax: 24, caixa: [-3.6, 3.6, -7.6, -6.2] },
};

/** A escada de FORA (cânion do Tributário, `escadaNaRocha.ts`): 2 lances por andar; cada lance sobe ANDAR/2 = 2,407 m em 4,137 m (≈30°). Aí o bicho pode sumir e reaparecer perto de você. */
export const ESCADA_DE_FORA = { andar: 4.814, lances: 2, subidaPorLance: 2.407, fundoPorLance: 4.137, graus: 30.2 };

/** ONDE O BICHO SOBE (poleiros): achados sozinhos pelo app em cada sala (`acharPoleiros`, `window.__poleiros()` lista os lugares: x, z, altura y e de onde salta).
 *  Alcance: gato = qualquer apoio firme (blocos até 1,5 m, obras até 3,7 m); lebre = até 0,9 m (`ALCANCE_LEBRE`); cachorros e dodô não sobem (o dodô só degraus, aos pulinhos).
 *  Sala nova: depois de montar, rodar `__poleiros()` na página de teste e conferir que esculturas e bases baixas aparecem. */
export const ALCANCE_POLEIRO = { gato: 3.7, lebre: 0.9 };
