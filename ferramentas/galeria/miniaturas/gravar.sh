#!/bin/bash
# Miniaturas em movimento do menu de categorias. Da raiz do projeto: bash ferramentas/galeria/miniaturas/gravar.sh cogente geral …
D=ferramentas/galeria/miniaturas; Q=$(mktemp -d); npx vite --port 5209 --strictPort > /dev/null 2>&1 & sleep 3
printf '%s\n' "$@" | xargs -P 3 -I{} node $D/gravar.cjs 5209 "$Q" {}
printf '%s\n' "$@" | xargs -P 3 -I{} python3 $D/montar.py "$Q" public/galerias/esferas {}
pgrep -f "vite --port 5209" | xargs -r kill; rm -r "$Q"
