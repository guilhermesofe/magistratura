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
