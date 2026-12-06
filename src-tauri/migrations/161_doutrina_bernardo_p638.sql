-- Doutrina: Bernardo Gonçalves Fernandes, Curso de Direito Constitucional, p. 638 (fotos do usuário).
INSERT INTO anotacoes (materia_id, item_id, tipo, texto)
SELECT i.materia_id, i.id, 'nota',
'📖 Bernardo Gonçalves, Curso de Dir. Constitucional, p. 638 — Cotas raciais (Lei 12.990/2014)

• STF, ADI 7.654 MC-Ref/DF (Rel. Min. Flávio Dino, 17/06/2024, Inf. 1141): o fim da vigência da ação afirmativa sem avaliar seu impacto e eficácia na redução das desigualdades raciais contraria os objetivos da própria lei e afronta o art. 3º da CF (sociedade justa e solidária, sem preconceito de raça e cor).
• As cotas DEVERÃO CONTINUAR até o Congresso concluir o PL 1.958/2021 (e depois o Executivo). Aprovada a nova lei, prevalece a nova deliberação do Legislativo.
• Interpretação conforme ao art. 6º da Lei 12.990/2014: o prazo é MARCO TEMPORAL para avaliar a eficácia da política (prorrogar e/ou realinhar) e, atingido o objetivo, prever medidas de encerramento. Afastada a leitura que extinga abruptamente as cotas.
• Base: Convenção Interamericana contra o Racismo (Decreto 19.932/2022), aprovada na forma do art. 5º, § 3º (equivale a emenda constitucional).'
FROM itens i JOIN materias m ON m.id = i.materia_id
WHERE m.nome = 'Direito Constitucional' AND i.curso = 'Intensivo II' AND i.aula = 1 AND i.fonte = 'pdf'
LIMIT 1;

INSERT INTO anotacoes (materia_id, item_id, tipo, texto)
SELECT i.materia_id, i.id, 'nota',
'📖 Bernardo Gonçalves, Curso de Dir. Constitucional, p. 638 — 5.1 Conceito de propriedade

• Propriedade: mais POLÍTICA que jurídica; já foi tida como um dos mais importantes direitos naturais (declarações de direitos do início do constitucionalismo).
• Tendências socializantes: autores defenderam que a propriedade seria um direito PROVISÓRIO, que se diluiria na coletivização das massas.
• Visão clássica: relação entre pessoa e coisa. Como é absurdo haver relação jurídica entre sujeito e coisa, adotou-se um SUJEITO PASSIVO (devedor) UNIVERSAL: todas as pessoas, com o DEVER DE RESPEITAR (abster-se de violar) o direito à coisa. Crítica: leitura presa ao direito civil e às relações privadas → deve ser ABANDONADA.
• Hoje (art. 5º, XXII, e art. 170, II, CF) a proteção é ABRANGENTE: patrimônio (e, nele, os direitos reais), direitos pessoais, propriedade literária e artística, invenções e descobertas. Essa extensão além de móveis e imóveis não é novidade: surgiu na Constituição de WEIMAR.
• Propriedade intelectual: STF declarou INCONSTITUCIONAL o parágrafo único do art. 40 da Lei 9.279/96 (prorrogação do prazo de patentes e modelos de utilidade quando o INPI demora no exame).
• Divisas entre Estados (MG, TO, BA, PI e GO): valem as linhas do laudo pericial do EXÉRCITO. Títulos duplicados sobre o mesmo imóvel (ACO 347/BA e ACO 652/PI, Rel. Min. Luiz Fux, 08/10/2014):
  1º) um título judicial e outro só registral → prevalece o JUDICIAL;
  2º) os dois judiciais → prevalece o que já TRANSITOU EM JULGADO;
  3º) nenhum transitou → prevalece o PRIMEIRO provimento judicial do juízo competente ratione loci, segundo o laudo do Exército.'
FROM itens i JOIN materias m ON m.id = i.materia_id
WHERE m.nome = 'Direito Constitucional' AND i.curso = 'Intensivo II' AND i.aula = 4 AND i.fonte = 'pdf'
LIMIT 1;
