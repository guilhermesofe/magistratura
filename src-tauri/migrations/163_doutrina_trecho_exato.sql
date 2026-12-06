-- Trecho mais exato (o do corpo da apostila, não o do sumário), para a nota ficar ao lado do texto certo.
UPDATE anotacoes SET texto = replace(texto, '🔎 Ações afirmativas', '🔎 Ações afirmativas (discriminações positivas)') WHERE texto LIKE '%🔎 Ações afirmativas' ;
UPDATE anotacoes SET texto = replace(texto, '🔎 Âmbito de proteção', '🔎 bem constitucionalmente protegido') WHERE texto LIKE '%🔎 Âmbito de proteção';
