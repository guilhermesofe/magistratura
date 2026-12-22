"""Troca as alternativas ERRADAS de questões da apostila (o gabarito não muda).
Uso: python3 scripts/questoes/gerar-erradas.py ARQUIVO.txt PREFIXO_DA_CHAVE MIGRATION.sql
ARQUIVO: "@chave" e as 4 erradas, uma por linha. A certa vem do banco (migrations anteriores)."""
import sqlite3, glob, re, json, sys, statistics as st
txt, pref, saida = sys.argv[1:4]
num = lambda f: int(re.search(r'/(\d+)_', f)[1])
c = sqlite3.connect(':memory:')
for f in sorted(glob.glob('src-tauri/migrations/*.sql'), key=num):
    if num(f) < num('/' + saida.split('/')[-1]): c.executescript(open(f).read())
novas = {}
for l in open(txt):
    l = l.strip()
    if l.startswith('@'): novas[l[1:]] = []; k = l[1:]
    elif l: novas[k].append(l)
sql, pos, raz = [open(saida).read().split('\n-- dados')[0].rstrip() if glob.glob(saida) else f'-- Alternativas erradas reescritas ({pref}): do tamanho da certa, com um erro cada. O gabarito não muda.', '-- dados'], {}, []
for k, er in novas.items():
    g, a = c.execute('SELECT gabarito, alternativas FROM questoes WHERE chave = ?', (pref + k,)).fetchone()
    a = json.loads(a)
    assert len(er) == 4 and len({*er, a[g]}) == 5, k
    it = iter(er); n = {l: (a[l] if l == g else next(it)) for l in 'ABCDE'}
    t = sorted((len(v) for v in n.values()), reverse=True); p = t.index(len(a[g])) + 1
    pos[p] = pos.get(p, 0) + 1; r = len(a[g]) / st.mean(map(len, er)); raz.append(r)
    if not .8 <= r <= 1.2: print('tamanho', k, round(r, 2), [len(v) for v in n.values()])
    q = lambda s: "'" + s.replace("'", "''") + "'"
    sql.append(f"UPDATE questoes SET alternativas = {q(json.dumps(n, ensure_ascii=False))} WHERE chave = {q(pref + k)} AND gabarito = '{g}';")
open(saida, 'w').write('\n'.join(sql) + '\n')
print(len(novas), 'questões; posição da certa por tamanho (1 = mais longa):', dict(sorted(pos.items())), 'razão média', round(st.mean(raz), 2))
