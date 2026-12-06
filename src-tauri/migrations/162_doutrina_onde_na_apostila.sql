-- Onde cada anotação de doutrina entra na apostila: a linha "🔎 …" é o trecho procurado nas páginas do PDF.
UPDATE anotacoes SET texto = texto || char(10) || '🔎 Ações afirmativas'
WHERE texto LIKE '📖 Bernardo Gonçalves%p. 638 — Cotas%' AND texto NOT LIKE '%🔎%';
UPDATE anotacoes SET texto = texto || char(10) || '🔎 Âmbito de proteção'
WHERE texto LIKE '📖 Bernardo Gonçalves%p. 638 — 5.1%' AND texto NOT LIKE '%🔎%';
