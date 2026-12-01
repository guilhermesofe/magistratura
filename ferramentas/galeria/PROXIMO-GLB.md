# Gerar o .glb da Galeria Constitucional depois do bake (para continuar em outra conversa)

Situação: em 30/11 o `galeria-v4.blend` foi remontado com as pinturas novas do Pavilhão II (Primavera, Verão, Outono,
Inverno, Cibele) e o bake da luz foi iniciado no PC do usuário, rodando sozinho (fora do Claude):

- log: `acervo/galerias/constitucional/trabalho/bake.log` (erros em `bake-erro.log`)
- terminou quando existir `acervo/galerias/constitucional/trabalho/bake/galeria.glb` e o processo `blender` não estiver mais rodando
- se precisar rodar de novo (PowerShell, na pasta `magistratura`):

```powershell
$env:BLEND="$PWD\acervo\galerias\constitucional\trabalho\galeria-v4.blend"; $env:PXM="70"; $env:SAMPLES="32"; $env:MAXP="12"; & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P ferramentas\galeria\bake.py *> acervo\galerias\constitucional\trabalho\bake.log
```

## Depois do bake (as ferramentas Node já estão instaladas em `ferramentas/galeria/gt/node_modules`)

Rodar na pasta `ferramentas/galeria/gt` (Git Bash). `T` = pasta de trabalho, `P` = arquivo publicado:

```bash
T=../../../acervo/galerias/constitucional/trabalho; P=../../../public/galerias/constitucional-1.glb
cp $P $T/constitucional-1-anterior.glb                         # guarda o atual antes de trocar
node unlit.mjs $T/bake/galeria.glb $T/g-unlit.glb              # materiais portal_* sem luz
node comprime.mjs $T/g-unlit.glb $P                            # compacta (meshopt)
node luzes.mjs $P 0.0009 && node reduz.mjs $P && node texmax.mjs $P
node cornija_fosca.mjs $P $P                                    # cornija dourada/marfim (a cor procedural se perde na exportação)
```

Passos do pipeline antigo (`parte.sh`) que NÃO dá para fazer agora, porque os arquivos não existem no PC:
- `troca.mjs` (troca o Moisés pela versão HQ): faltam `moises-hq.glb` e `galeria-v2-spots.json`. Pular.
- `tampa.mjs`: falta `tampa.json`. Pular.
- `cap.cjs` (fotos de conferência): opcional.

## Conferir antes de publicar
1. Abrir o .glb no visualizador (`ferramentas/galeria/galerias.html`) ou renderizar e olhar o Pavilhão II: as pinturas
   novas no teto, a cornija 3D inteira encostando no teto, sem buracos.
2. Comparar o tamanho com o anterior (~80–90 MB). Se algo der errado, voltar `constitucional-1-anterior.glb`.

## Visualizador (partes base64 de 12 MB)
```bash
cd ../visor 2>/dev/null || mkdir -p ../visor && cd ../visor
rm -f constitucional-1-parte*.txt; base64 -w0 ../../../public/galerias/constitucional-1.glb > all.b64
split -b 12000000 -d -a 2 --additional-suffix=.txt all.b64 constitucional-1-parte && rm all.b64
```
Atualizar a lista `arquivo: [...]` em `galerias.html` com o número de partes.

## Enviar ao GitHub
`public/galerias/constitucional-1.glb` usa Git LFS. Branch de trabalho: `ccr-b5a87aa4-n1fyc3` (outro Claude na nuvem
também usa esse branch: fazer `git pull --rebase` antes do `git push`).

## Pendências do Pavilhão II (depois do .glb)
- Cornija: confirmar no 3D que a cornija do usuário encosta reta no corte do teto (5,48 nas coordenadas do teto) em todo o perímetro.
- Canto preto à direita do painel de Maio (vista lado_oeste_+1.6): procurar foto que cubra.
- Grades A/B/C por vão, faixa de losangos real, demais medalhões, quinas sul, painel branco da parede oeste.
- Composições: `bash ferramentas/galeria/primavera.sh` e `bash ferramentas/galeria/outono.sh` refazem Primavera e Outono.

## 01/12: antes do próximo bake
1. `blender -b <trabalho>/galeria-v4.blend -P ferramentas/galeria/refletores/aplicar_no_blend.py` → `galeria-v5.blend`
   (Liberdade de volta + 19 refletores escondidos na cornija com luz fraca; `REFLETOR_W` ajusta a força, padrão 1,5 W).
2. Ainda faltam no .blend: tampar os furos da beirada do teto (o fundo `portal_teto_apollon_fundo` sumiu), as frestas ao lado
   dos batentes e `sculpture.800.tela`. Ver `ferramentas/galeria/buracos/LEIAME.md`.
3. Bake com `BLEND=...galeria-v5.blend` e depois os passos acima (incluindo `cornija_fosca.mjs`).
