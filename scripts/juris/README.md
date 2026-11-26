# Catálogo de jurisprudência (STF e STJ)

O VerLex importa sozinho qualquer `verlex-juris*.json` da pasta Downloads (ou pelo botão **Importar pacote** da aba Jurisprudência).
Importar de novo atualiza as decisões pela `chave`; o que foi cadastrado no programa continua lá.

```json
{
  "tipo": "verlex-juris",
  "decisoes": [
    {
      "chave": "stf-tema_rg-1068", "tribunal": "STF", "tipo": "tema_rg", "numero": "1068", "processo": "RE 1.235.340",
      "materia": "Direito Processual Penal", "assunto": "Tribunal do Júri", "enunciado": "A soberania dos veredictos…",
      "situacao": "vigente", "nota": null, "efeito": "precedente qualificado", "julgado_em": "2024-09-12", "url": "https://…",
      "superada_por": [], "relacionadas": ["stf-adc-43"]
    }
  ]
}
```

- `tipo`: `sumula_vinculante`, `sumula`, `tema_rg`, `repetitivo`, `controle_concentrado`, `iac`, `outro`.
- `situacao`: `vigente`, `superada`, `cancelada`, `revisada`, `pendente`. Superada e cancelada aparecem em vermelho na apostila e cinza no grafo, riscadas no painel.
- `materia`: o nome da matéria no VerLex (ex.: "Direito Civil"), para a decisão aparecer nas apostilas dessa matéria.
- `superada_por` e `relacionadas`: chaves de outras decisões; viram as ligações do grafo.

## Curadoria (Buscador Dizer o Direito)

`dod/` guarda só índices conferidos no Buscador Dizer o Direito (número da súmula, situação, assunto, título da edição da Jurisprudência em Teses e os temas/súmulas que ela cita) — nenhum texto do site.
`python3 curadoria_dod.py ../../pacotes/verlex-juris.json` gera `curadoria.json`, que o `montar.py` aplica antes de ligar as decisões:

- súmulas superadas/canceladas que as bases oficiais dão como vigentes (situação + nota própria + `superada_por`);
- assunto das decisões em "Outros temas": o assunto da súmula no DOD, o título da edição da Jurisprudência em Teses que cita o tema, ou o dos vizinhos mais parecidos da mesma matéria;
- `relacionadas` entre decisões citadas na mesma edição da Jurisprudência em Teses.
