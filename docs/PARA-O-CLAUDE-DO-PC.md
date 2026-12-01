# Para o Claude do PC: Pavilhão II (01/12, sessão na nuvem)

Leia antes `docs/PASSAGEM.md` e `ferramentas/galeria/PROXIMO-GLB.md`. Branch `ccr-b5a87aa4-n1fyc3`. Faça `git pull` e `git lfs pull`.

## 0. Primeiro passo (antes de tudo)
Rode na pasta magistratura e mostre o relatório ao usuário:
```
blender -b --factory-startup -P ferramentas/galeria/conferencia/conferir_teto.py
```
Ele abre **todos** os `.blend` de `acervo/galerias/constitucional/`, conta os furos do teto escaneado em cada um e lista
o que cada `.blend` tem e o `.glb` do bake de 01/12 (6f9afad) **não** tem — ou seja, o que o usuário corrigiu aí e não
entrou no teto. Resultado em `ferramentas/galeria/conferencia/RELATORIO-TETO.md` (no .glb de 01/12: 50 furos, 27 grandes).

## 1. Atenção: provavelmente o bake usou o teto ANTIGO
O bake de 30/11→01/12 (2h48) foi feito em `acervo/galerias/constitucional/trabalho/galeria-v4.blend`. O `.glb` gerado
(commit 6f9afad) **voltou a ter os furos do teto** que vocês já tinham resolvido aí no PC. O usuário acha que esse
`galeria-v4.blend` é de **antes** das correções. Antes de qualquer coisa:
- descubra qual `.blend` tem os furos tampados (e as outras correções) e use **esse** como base;
- confira com as fotos `ferramentas/galeria/buracos/2026-12-01-furo-folha-01..07.jpg` (27 furos numerados, com posição e
  tamanho em `2026-12-01-furos-numerados.json`): todos ficam logo acima da cornija (cota 3,0–3,3), embaixo dos medalhões.
- O `.glb` de 6f9afad **não foi publicado**: o anterior voltou para `public/galerias/constitucional-1.glb`.

## 2. O que fizemos na nuvem (Blender 5.3 via `pip install bpy`)
- **Vistoria** (`ferramentas/galeria/buracos/`): fundo magenta mostra furos; `achar_furos.py` acha as bordas abertas
  do `portal_teto_apollon`. Também achamos: frestas novas ao lado dos batentes das janelas/portas (sala alargada).
- **O que sumiu no .glb novo** (comparado com o anterior): a Liberdade de Delacroix com a moldura
  (`sculpture.200.tela/.moldura`), `sculpture.800.tela`, os refletores PAR do chão, `spot_quadro_0-2`,
  `portal_teto_apollon_fundo` (o fundo que tampava os furos) e a tampa do corte. Causa provável: o bake rodou sem
  `extras.py`/`anexo.py` antes e sem `troca.mjs`/`tampa.mjs` depois (ver `parte.sh`).
- **Cornija preta e branca**: os materiais `Ouro_envelhecido*`, `Ouro_fosco_bolo*`, `Pintura_marfim*` chegam no `.glb`
  como branco puro metálico (o dourado era procedural e se perde na exportação). O usuário quer a cornija **dourada e
  do mesmo tom do dourado do teto**. Medido no teto (`gt/ouro_do_teto.mjs`): sRGB **149,114,70** (médio),
  174,132,86 (realce), 133,96,52 (sombra). Correção depois do bake: `node cornija_fosca.mjs $P $P` (já no
  PROXIMO-GLB.md; `K_OURO` padrão 1,9 calibrado no visualizador). Melhor ainda: no Blender, dar essas cores à cornija
  (ou assar a cor dela) para não depender do pós-processo.
- **Liberdade de volta**: tirada do `.glb` anterior e encostada na parede oeste nova (x −4,988 → −5,15), em
  `public/modelos/obras/pavilhao-2/acrescimos-pav2.glb`.
- **Refletor padrão do projeto** (decisão do usuário, ver `public/galerias/REGRAS.md` › Iluminação padrão): refletor LED
  com **suporte em U** modelado por nós (`public/modelos/iluminacao/refletor-led/`, branco/preto, 5/30 cm). Base do U
  inteira na superfície, braços nas laterais com o parafuso no meio da lateral, tela em **báscula**. **Deitado** = luz
  mais larga; **em pé** = luz mais estreita. Vai em qualquer lugar (chão, parede, teto, rampa):
  `ferramentas/galeria/refletores/refletor_lib.py` → `colocar(ponto, normal, alvo, formato, cor, tamanho, luz_w)`
  assenta a base, vira o conjunto e calcula a báscula para o alvo (testado: erro de mira 0,1°).
- **No Pavilhão II, no lugar dos originais do Louvre**: na beirada em cima da cornija, na frente da base marfim, 3 por
  medalhão (lado de fora do medalhão, logo depois da plaquinha do mês, entre os cativos), como na foto
  `public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg`. Deitado (luz larga
  ao longo da abóbada), luz fraca (1,5 W). Fotos em `ferramentas/galeria/refletores/2026-12-01-*.jpg`.

## 3. O que precisa ser feito no PC (nesta ordem)
1. Abrir o `.blend` **com os furos já tampados** (ver item 1). Conferir as frestas dos batentes e o fundo do teto.
2. `blender -b <esse>.blend -P ferramentas/galeria/refletores/aplicar_no_blend.py` → põe a Liberdade (salva `...-v5.blend`).
3. `blender -b <...-v5>.blend -P ferramentas/galeria/refletores/refletores_originais.py` → tira os refletores
   anteriores e põe os 3 por medalhão com luz fraca (salva `...-refletores.blend`). Variáveis: `MIRA` (abobada |
   oposto | graus | x,y,z) — **pergunte ao usuário para onde ele quer a luz** —, `FORMATO` (deitado | em-pe), `REFLETOR_W`. **Confira no 3D** a lista
   `MEDALHOES` (y dos 12 medalhões e o lado dos cativos): foram estimados na nuvem pelos furos; o de junho (oeste
   y = 1,56) foi conferido com a foto. Na nuvem, 2 pontos do oeste ficaram sem apoio livre (o script avisa).
4. Rodar `extras.py`/`anexo.py` se ainda faltar o que eles põem (`sculpture.800.tela`, `spot_quadro_*`, refletores
   do Moisés etc.) — sem duplicar o que já existe.
5. Mostrar ao usuário as fotos de cada mudança **antes** do bake (regra dele: obra por obra, lado a lado).
6. Bake com o `.blend` final, depois os passos do `PROXIMO-GLB.md` (inclui `cornija_fosca.mjs`).
   **Para não levar 3 horas de novo**: o `bake.py` já reaproveita o que não mudou — rode com `SO="<regex>"` só com as
   peças que mudaram (ex.: `SO="pav2_|portal_|teto|cornija"`); as outras usam a textura guardada em `bake/obj/`.
   Os 34 refletores com luz fraca quase não pesam no tempo. O notebook tem Intel Iris Xe (integrada): o Cycles não
   costuma usar essa placa (o suporte Intel do Cycles é para as Arc), então o bake continua na CPU — confira em
   Preferências › Sistema do Blender; se aparecer a placa em oneAPI, teste, senão fique na CPU. Notebook na tomada e no
   modo de desempenho máximo ajuda.
7. Conferir com `ferramentas/galeria/buracos/` (magenta) e comparar lado a lado com o anterior antes de subir.
8. Atualizar `docs/PASSAGEM.md`, commit e push na mesma branch, sem force push.

## 4. Na nuvem, só para referência
- Peça de teste do Furo 1 (`ferramentas/galeria/buracos/furo01/`): **não usar** se aí os furos já estão resolvidos.
