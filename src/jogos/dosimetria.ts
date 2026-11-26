/** Dosimetria relâmpago: cenários de cálculo trifásico (CP, art. 68) com critérios declarados no próprio enunciado. */

export interface Crime { nome: string; artigo: string; min: number; max: number } // em meses
export const CRIMES: Crime[] = [
  { nome: "Furto simples", artigo: "CP, art. 155, caput", min: 12, max: 48 },
  { nome: "Roubo", artigo: "CP, art. 157, caput", min: 48, max: 120 },
  { nome: "Homicídio simples", artigo: "CP, art. 121, caput", min: 72, max: 240 },
  { nome: "Homicídio qualificado", artigo: "CP, art. 121, § 2º", min: 144, max: 360 },
  { nome: "Estelionato", artigo: "CP, art. 171, caput", min: 12, max: 60 },
  { nome: "Receptação", artigo: "CP, art. 180, caput", min: 12, max: 48 },
  { nome: "Tráfico de drogas", artigo: "Lei 11.343/2006, art. 33, caput", min: 60, max: 180 },
  { nome: "Extorsão", artigo: "CP, art. 158, caput", min: 48, max: 120 },
  { nome: "Estupro", artigo: "CP, art. 213, caput", min: 72, max: 120 },
  { nome: "Peculato", artigo: "CP, art. 312, caput", min: 24, max: 144 },
];
/** Causas de aumento (+) e diminuição (−) compatíveis com cada crime, com a fração aplicada. */
export const CAUSAS: { crimes: string[]; nome: string; fracao: [number, number]; sinal: 1 | -1 }[] = [
  { crimes: ["*"], nome: "tentativa (CP, art. 14, II), reduzindo em 1/3", fracao: [1, 3], sinal: -1 },
  { crimes: ["*"], nome: "tentativa (CP, art. 14, II), reduzindo em 1/2", fracao: [1, 2], sinal: -1 },
  { crimes: ["*"], nome: "tentativa (CP, art. 14, II), reduzindo em 2/3", fracao: [2, 3], sinal: -1 },
  { crimes: ["Roubo"], nome: "concurso de pessoas (CP, art. 157, § 2º, II), aumentando em 1/3", fracao: [1, 3], sinal: 1 },
  { crimes: ["Roubo"], nome: "emprego de arma de fogo (CP, art. 157, § 2º-A, I), aumentando em 2/3", fracao: [2, 3], sinal: 1 },
  { crimes: ["Furto simples"], nome: "repouso noturno (CP, art. 155, § 1º), aumentando em 1/3", fracao: [1, 3], sinal: 1 },
  { crimes: ["Tráfico de drogas"], nome: "tráfico privilegiado (Lei 11.343/2006, art. 33, § 4º), reduzindo em 2/3", fracao: [2, 3], sinal: -1 },
  { crimes: ["Tráfico de drogas"], nome: "tráfico privilegiado (Lei 11.343/2006, art. 33, § 4º), reduzindo em 1/6", fracao: [1, 6], sinal: -1 },
  { crimes: ["Homicídio simples"], nome: "homicídio privilegiado (CP, art. 121, § 1º), reduzindo em 1/6", fracao: [1, 6], sinal: -1 },
  { crimes: ["Estelionato", "Furto simples", "Receptação", "Peculato"], nome: "arrependimento posterior (CP, art. 16), reduzindo em 1/3", fracao: [1, 3], sinal: -1 },
];

export interface Cenario { crime: Crime; negativas: number; agravante: boolean; atenuante: boolean; causa: (typeof CAUSAS)[number] | null; base: number; intermediaria: number; definitiva: number; enunciado: string[] }

const r = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
/** Monta um cenário; o nível decide quantas fases têm movimento. */
export function cenario(nivel: number, sorteio: () => number = Math.random): Cenario {
  const rnd = (a: number, b: number) => a + Math.floor(sorteio() * (b - a + 1));
  const crime = CRIMES[rnd(0, CRIMES.length - 1)];
  const negativas = nivel <= 2 ? rnd(0, 2) : rnd(0, 4);
  const agravante = nivel >= 3 && sorteio() < 0.5;
  const atenuante = nivel >= 4 && sorteio() < 0.45;
  const causas = CAUSAS.filter((c) => c.crimes.includes("*") || c.crimes.includes(crime.nome));
  const causa = nivel >= 2 && sorteio() < 0.8 ? causas[rnd(0, causas.length - 1)] : null;
  // 1ª fase: cada circunstância judicial negativa aumenta 1/8 do intervalo entre mínimo e máximo
  const base = crime.min + (negativas * (crime.max - crime.min)) / 8;
  // 2ª fase: agravante e atenuante de 1/6 cada (sobre a pena-base); se ambas, compensam. A atenuante não leva abaixo do mínimo (Súmula 231/STJ)
  let intermediaria = base;
  if (agravante && !atenuante) intermediaria = base + base / 6;
  if (atenuante && !agravante) intermediaria = Math.max(crime.min, base - base / 6);
  // 3ª fase: causa de aumento ou diminuição sobre a pena intermediária
  const definitiva = causa ? intermediaria + (causa.sinal * intermediaria * causa.fracao[0]) / causa.fracao[1] : intermediaria;
  const enunciado = [
    `${crime.nome} (${crime.artigo}): pena de ${fmt(crime.min)} a ${fmt(crime.max)}.`,
    negativas ? `${negativas} ${negativas === 1 ? "circunstância judicial desfavorável" : "circunstâncias judiciais desfavoráveis"} (art. 59); cada uma aumenta 1/8 do intervalo da pena.` : "Todas as circunstâncias judiciais favoráveis (art. 59).",
    agravante && atenuante ? "Réu reincidente (art. 61, I) e com confissão espontânea (art. 65, III, d): compensam-se." : agravante ? "Réu reincidente (art. 61, I): agravante de 1/6." : atenuante ? "Confissão espontânea (art. 65, III, d): atenuante de 1/6, sem ir abaixo do mínimo (Súmula 231/STJ)." : "Sem agravantes nem atenuantes.",
    causa ? `Na 3ª fase, ${causa.nome}.` : "Sem causas de aumento ou de diminuição.",
  ];
  void r;
  return { crime, negativas, agravante, atenuante, causa, base, intermediaria, definitiva, enunciado };
}

/** Meses (com fração) → anos, meses e dias (mês de 30 dias). */
export function partes(meses: number) {
  const total = Math.round(meses * 30);
  return { anos: Math.floor(total / 360), meses: Math.floor((total % 360) / 30), dias: total % 30 };
}
export function fmt(meses: number) {
  const p = partes(meses);
  const s = [p.anos ? `${p.anos} ${p.anos === 1 ? "ano" : "anos"}` : "", p.meses ? `${p.meses} ${p.meses === 1 ? "mês" : "meses"}` : "", p.dias ? `${p.dias} ${p.dias === 1 ? "dia" : "dias"}` : ""].filter(Boolean);
  return s.length ? s.join(", ") : "0";
}
/** Confere a resposta com tolerância de 1 dia (arredondamentos). */
export const confereDias = (anos: number, meses: number, dias: number, esperado: number) => Math.abs(anos * 360 + meses * 30 + dias - Math.round(esperado * 30)) <= 1;
