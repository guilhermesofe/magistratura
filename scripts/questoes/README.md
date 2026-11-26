# Coleta de questões oficiais de juiz

Gera pacotes `verlex-questoes-*.json` a partir das provas objetivas e dos gabaritos **definitivos** publicados pelas bancas.
O VerLex importa sozinho qualquer `verlex-questoes-*.json` que estiver na pasta Downloads.

```bash
pip install pymupdf        # e poppler-utils (pdftotext)
python3 montar.py PASTA_FGV PASTA_CEBRASPE ../../pacotes/verlex-questoes-juiz.json
```

- `ler_cebraspe.py`: provas do Cebraspe ("Questão N", 4 ou 5 alternativas), gabarito com X = anulada e as justificativas oficiais dos recursos, que viram o comentário da questão.
- `ler_fgv.py`: lê o caderno tipo 1 (duas colunas) e os quadros de gabarito; textos de apoio ("Texto 1") vão para as questões que os citam.
- `classificar.py`: matéria pela ordem dos blocos do caderno + palavras-chave; tema específico por padrões.
- `montar.py`: lista dos concursos (prova, gabarito definitivo e preliminar). Anulada = `anulada: true` sem gabarito; definitivo diferente do preliminar = `gabarito_preliminar`.
- `comentar.py`: aplica os comentários próprios de `comentarios/<matéria>.json` (`{id: texto}`) às questões sem justificativa da banca; `montar.py` já chama no fim. Para só atualizar o pacote: `python3 comentar.py ../../pacotes/verlex-questoes-juiz.json`.
