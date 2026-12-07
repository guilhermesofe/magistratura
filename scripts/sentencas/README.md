# Prática de sentença: casos de provas anteriores

Cadernos oficiais de sentença cível e penal de concursos de juiz (FGV, Cebraspe e tribunais) e espelhos de correção publicados.

```bash
python3 baixar.py PASTA
python3 montar.py PASTA ../../pacotes/prumo-sentencas.json
```

- `fontes.py`: lista dos cadernos e espelhos (para incluir um concurso novo, acrescente a linha).
- `montar.py`: tira capa, folhas de rascunho e rodapés, junta as linhas em parágrafos e liga o espelho ao caso do mesmo concurso.
- O Prumo importa sozinho o `prumo-sentencas.json` da pasta Downloads (aba Treino escrito e oral › Prática de sentença).
