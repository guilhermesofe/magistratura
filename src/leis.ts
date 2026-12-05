/**
 * Catálogo do Vade Mecum: endereços do texto compilado no Planalto (e nos sites oficiais de MG e BA, para as Constituições estaduais).
 * O endereço de cada lei pode ser corrigido na própria janela, e novas leis podem ser incluídas.
 */
export interface LeiCatalogo {
  id: string;
  sigla: string;
  nome: string;
  grupo: string;
  url: string;
  apelidos?: string[];
}

const P = "https://www.planalto.gov.br/ccivil_03/";

export const CATALOGO: LeiCatalogo[] = [
  { id: "cf", sigla: "CF", nome: "Constituição Federal de 1988 (com ADCT)", grupo: "Constituição", url: `${P}constituicao/constituicao.htm`, apelidos: ["constituição", "carta magna", "adct"] },
  { id: "ce-mg", sigla: "CE/MG", nome: "Constituição do Estado de Minas Gerais de 1989", grupo: "Constituição", url: "https://www.almg.gov.br/atividade-parlamentar/leis/legislacao-mineira/lei/texto/?tipo=CON&num=1989&ano=1989&comp=&cons=1", apelidos: ["minas gerais", "constituição mineira", "constituição estadual", "cemg", "tjmg"] },
  { id: "ce-ba", sigla: "CE/BA", nome: "Constituição do Estado da Bahia de 1989 (até a EC 36)", grupo: "Constituição", url: "https://www.al.ba.gov.br/fserver/:imagensAlbanet:upload:Constituicao_EGBA_EC-36.pdf", apelidos: ["bahia", "constituição baiana", "constituição estadual", "ceba", "tjba"] },

  { id: "cc", sigla: "CC", nome: "Código Civil · Lei 10.406/2002", grupo: "Códigos", url: `${P}leis/2002/l10406compilada.htm`, apelidos: ["código civil", "10406"] },
  { id: "cpc", sigla: "CPC", nome: "Código de Processo Civil · Lei 13.105/2015", grupo: "Códigos", url: `${P}_ato2015-2018/2015/lei/l13105.htm`, apelidos: ["processo civil", "13105"] },
  { id: "cp", sigla: "CP", nome: "Código Penal · Decreto-Lei 2.848/1940", grupo: "Códigos", url: `${P}decreto-lei/del2848compilado.htm`, apelidos: ["código penal", "2848"] },
  { id: "cpp", sigla: "CPP", nome: "Código de Processo Penal · Decreto-Lei 3.689/1941", grupo: "Códigos", url: `${P}decreto-lei/del3689compilado.htm`, apelidos: ["processo penal", "3689"] },
  { id: "ctn", sigla: "CTN", nome: "Código Tributário Nacional · Lei 5.172/1966", grupo: "Códigos", url: `${P}leis/l5172compilado.htm`, apelidos: ["tributário", "5172"] },
  { id: "cdc", sigla: "CDC", nome: "Código de Defesa do Consumidor · Lei 8.078/1990", grupo: "Códigos", url: `${P}leis/l8078compilado.htm`, apelidos: ["consumidor", "8078"] },
  { id: "ce", sigla: "CE", nome: "Código Eleitoral · Lei 4.737/1965", grupo: "Códigos", url: `${P}leis/l4737compilado.htm`, apelidos: ["eleitoral", "4737"] },

  { id: "lindb", sigla: "LINDB", nome: "Lei de Introdução às Normas do Direito Brasileiro · DL 4.657/1942", grupo: "Leis gerais", url: `${P}decreto-lei/del4657compilado.htm`, apelidos: ["introdução", "4657"] },
  { id: "eca", sigla: "ECA", nome: "Estatuto da Criança e do Adolescente · Lei 8.069/1990", grupo: "Leis gerais", url: `${P}leis/l8069.htm`, apelidos: ["criança", "adolescente", "8069"] },
  { id: "idoso", sigla: "Estatuto da Pessoa Idosa", nome: "Estatuto da Pessoa Idosa · Lei 10.741/2003", grupo: "Leis gerais", url: `${P}leis/2003/l10.741.htm`, apelidos: ["idoso", "10741"] },
  { id: "pcd", sigla: "LBI", nome: "Estatuto da Pessoa com Deficiência · Lei 13.146/2015", grupo: "Leis gerais", url: `${P}_ato2015-2018/2015/lei/l13146.htm`, apelidos: ["deficiência", "inclusão", "13146"] },
  { id: "lgpd", sigla: "LGPD", nome: "Lei Geral de Proteção de Dados · Lei 13.709/2018", grupo: "Leis gerais", url: `${P}_ato2015-2018/2018/lei/l13709.htm`, apelidos: ["dados pessoais", "13709"] },
  { id: "marco-civil", sigla: "Marco Civil", nome: "Marco Civil da Internet · Lei 12.965/2014", grupo: "Leis gerais", url: `${P}_ato2011-2014/2014/lei/l12965.htm`, apelidos: ["internet", "12965"] },
  { id: "registros", sigla: "LRP", nome: "Lei de Registros Públicos · Lei 6.015/1973", grupo: "Leis gerais", url: `${P}leis/l6015compilada.htm`, apelidos: ["registros públicos", "6015"] },

  { id: "lia", sigla: "LIA", nome: "Lei de Improbidade Administrativa · Lei 8.429/1992", grupo: "Administrativo", url: `${P}leis/l8429.htm`, apelidos: ["improbidade", "8429"] },
  { id: "licitacoes", sigla: "Lei de Licitações", nome: "Licitações e Contratos · Lei 14.133/2021", grupo: "Administrativo", url: `${P}_ato2019-2022/2021/lei/l14133.htm`, apelidos: ["licitação", "contratos administrativos", "14133"] },
  { id: "processo-adm", sigla: "LPA", nome: "Processo Administrativo Federal · Lei 9.784/1999", grupo: "Administrativo", url: `${P}leis/l9784.htm`, apelidos: ["processo administrativo", "9784"] },
  { id: "servidores", sigla: "Lei 8.112", nome: "Regime Jurídico dos Servidores Federais · Lei 8.112/1990", grupo: "Administrativo", url: `${P}leis/l8112cons.htm`, apelidos: ["servidor", "8112"] },
  { id: "anticorrupcao", sigla: "Lei Anticorrupção", nome: "Lei Anticorrupção · Lei 12.846/2013", grupo: "Administrativo", url: `${P}_ato2011-2014/2013/lei/l12846.htm`, apelidos: ["leniência", "12846"] },
  { id: "desapropriacao", sigla: "DL 3.365", nome: "Desapropriação por utilidade pública · DL 3.365/1941", grupo: "Administrativo", url: `${P}decreto-lei/del3365.htm`, apelidos: ["desapropriação", "3365"] },
  { id: "tombamento", sigla: "DL 25", nome: "Tombamento · Decreto-Lei 25/1937", grupo: "Administrativo", url: `${P}decreto-lei/del0025.htm`, apelidos: ["patrimônio histórico", "tombamento"] },
  { id: "acao-popular", sigla: "LAP", nome: "Ação Popular · Lei 4.717/1965", grupo: "Administrativo", url: `${P}leis/l4717.htm`, apelidos: ["ação popular", "4717"] },
  { id: "acp", sigla: "LACP", nome: "Ação Civil Pública · Lei 7.347/1985", grupo: "Administrativo", url: `${P}leis/l7347orig.htm`, apelidos: ["ação civil pública", "7347"] },

  { id: "ms", sigla: "Lei do MS", nome: "Mandado de Segurança · Lei 12.016/2009", grupo: "Processo e controle", url: `${P}_ato2007-2010/2009/lei/l12016.htm`, apelidos: ["mandado de segurança", "12016"] },
  { id: "adi", sigla: "Lei 9.868", nome: "ADI e ADC · Lei 9.868/1999", grupo: "Processo e controle", url: `${P}leis/l9868.htm`, apelidos: ["controle de constitucionalidade", "9868"] },
  { id: "adpf", sigla: "Lei 9.882", nome: "ADPF · Lei 9.882/1999", grupo: "Processo e controle", url: `${P}leis/l9882.htm`, apelidos: ["arguição", "9882"] },
  { id: "mi", sigla: "Lei 13.300", nome: "Mandado de Injunção · Lei 13.300/2016", grupo: "Processo e controle", url: `${P}_ato2015-2018/2016/lei/l13300.htm`, apelidos: ["injunção", "13300"] },
  { id: "juizados", sigla: "Lei 9.099", nome: "Juizados Especiais · Lei 9.099/1995", grupo: "Processo e controle", url: `${P}leis/l9099.htm`, apelidos: ["juizado", "9099"] },
  { id: "lef", sigla: "LEF", nome: "Execução Fiscal · Lei 6.830/1980", grupo: "Processo e controle", url: `${P}leis/l6830.htm`, apelidos: ["execução fiscal", "6830"] },

  { id: "lep", sigla: "LEP", nome: "Lei de Execução Penal · Lei 7.210/1984", grupo: "Penal", url: `${P}leis/l7210.htm`, apelidos: ["execução penal", "7210"] },
  { id: "drogas", sigla: "Lei de Drogas", nome: "Lei de Drogas · Lei 11.343/2006", grupo: "Penal", url: `${P}_ato2004-2006/2006/lei/l11343.htm`, apelidos: ["drogas", "tráfico", "11343"] },
  { id: "maria-da-penha", sigla: "Maria da Penha", nome: "Lei Maria da Penha · Lei 11.340/2006", grupo: "Penal", url: `${P}_ato2004-2006/2006/lei/l11340.htm`, apelidos: ["violência doméstica", "11340"] },
  { id: "hediondos", sigla: "Lei 8.072", nome: "Crimes Hediondos · Lei 8.072/1990", grupo: "Penal", url: `${P}leis/l8072.htm`, apelidos: ["hediondo", "8072"] },
  { id: "org-criminosa", sigla: "Lei 12.850", nome: "Organizações Criminosas · Lei 12.850/2013", grupo: "Penal", url: `${P}_ato2011-2014/2013/lei/l12850.htm`, apelidos: ["colaboração premiada", "12850"] },
  { id: "interceptacao", sigla: "Lei 9.296", nome: "Interceptação Telefônica · Lei 9.296/1996", grupo: "Penal", url: `${P}leis/l9296.htm`, apelidos: ["interceptação", "9296"] },
  { id: "abuso", sigla: "Lei 13.869", nome: "Abuso de Autoridade · Lei 13.869/2019", grupo: "Penal", url: `${P}_ato2019-2022/2019/lei/l13869.htm`, apelidos: ["abuso de autoridade", "13869"] },
  { id: "ordem-tributaria", sigla: "Lei 8.137", nome: "Crimes contra a Ordem Tributária · Lei 8.137/1990", grupo: "Penal", url: `${P}leis/l8137.htm`, apelidos: ["sonegação", "8137"] },
  { id: "ambiental-crimes", sigla: "Lei 9.605", nome: "Crimes Ambientais · Lei 9.605/1998", grupo: "Penal", url: `${P}leis/l9605.htm`, apelidos: ["ambiental", "9605"] },

  { id: "falencias", sigla: "Lei 11.101", nome: "Recuperação Judicial e Falência · Lei 11.101/2005", grupo: "Empresarial", url: `${P}_ato2004-2006/2005/lei/l11101.htm`, apelidos: ["falência", "recuperação judicial", "11101"] },
  { id: "sa", sigla: "Lei das S.A.", nome: "Sociedades por Ações · Lei 6.404/1976", grupo: "Empresarial", url: `${P}leis/l6404consol.htm`, apelidos: ["sociedade anônima", "6404"] },
  { id: "propriedade-industrial", sigla: "LPI", nome: "Propriedade Industrial · Lei 9.279/1996", grupo: "Empresarial", url: `${P}leis/l9279.htm`, apelidos: ["marca", "patente", "9279"] },

  { id: "kandir", sigla: "LC 87", nome: "ICMS (Lei Kandir) · LC 87/1996", grupo: "Tributário", url: `${P}leis/lcp/lcp87.htm`, apelidos: ["icms", "kandir"] },
  { id: "iss", sigla: "LC 116", nome: "ISS · LC 116/2003", grupo: "Tributário", url: `${P}leis/lcp/lcp116.htm`, apelidos: ["iss", "issqn"] },
  { id: "reforma", sigla: "LC 214", nome: "Reforma Tributária (IBS, CBS, IS) · LC 214/2025", grupo: "Tributário", url: `${P}leis/lcp/lcp214.htm`, apelidos: ["ibs", "cbs", "reforma tributária"] },

  { id: "eleicoes", sigla: "Lei das Eleições", nome: "Lei das Eleições · Lei 9.504/1997", grupo: "Eleitoral", url: `${P}leis/l9504.htm`, apelidos: ["eleições", "9504"] },
  { id: "inelegibilidade", sigla: "LC 64", nome: "Inelegibilidades · LC 64/1990", grupo: "Eleitoral", url: `${P}leis/lcp/lcp64.htm`, apelidos: ["ficha limpa", "inelegibilidade"] },
  { id: "partidos", sigla: "Lei 9.096", nome: "Partidos Políticos · Lei 9.096/1995", grupo: "Eleitoral", url: `${P}leis/l9096.htm`, apelidos: ["partido", "9096"] },
];

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Encontra a lei por sigla, nome, número ("8.429" ou "8429") ou apelido. */
export function buscarLei(lista: LeiCatalogo[], termo: string): LeiCatalogo[] {
  const t = semAcento(termo.trim()).replace(/\./g, "");
  if (!t) return lista;
  return lista.filter((l) => semAcento([l.sigla, l.nome, ...(l.apelidos ?? [])].join(" ")).replace(/\./g, "").includes(t));
}

/** Só o número e o ano ("Lei 13.105/2015"), para decorar. Sem número (Constituições), fica a sigla com o ano. */
export function numeroDaLei(l: Pick<LeiCatalogo, "nome" | "sigla">): string {
  const m = l.nome.match(/((?:Lei Complementar|Decreto-Lei|Lei|LC|DL|Decreto)\s+n?º?\s*[\d.]+\/\d{4})/);
  if (m) return m[1].replace(/^DL /, "Decreto-Lei ").replace(/^LC /, "Lei Complementar ");
  const ano = l.nome.match(/\b(1[89]\d\d|20\d\d)\b/);
  return ano ? `${l.sigla}/${ano[1]}` : l.sigla;
}
