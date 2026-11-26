# Prática de sentença: casos de provas anteriores

Cadernos oficiais de sentença cível e penal de concursos de juiz (FGV, Cebraspe e tribunais) e espelhos de correção publicados.

```bash
python3 baixar.py PASTA
python3 montar.py PASTA ../../pacotes/verlex-sentencas.json
```

- `fontes.py`: lista dos cadernos e espelhos (para incluir um concurso novo, acrescente a linha).
- `montar.py`: tira capa, folhas de rascunho e rodapés, junta as linhas em parágrafos e liga o espelho ao caso do mesmo concurso.
- O VerLex importa sozinho o `verlex-sentencas.json` da pasta Downloads (aba Treino escrito e oral › Prática de sentença).
