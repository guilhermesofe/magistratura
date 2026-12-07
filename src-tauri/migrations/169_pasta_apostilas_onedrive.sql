-- 07/12/2026: as apostilas saem do OneDrive e passam a ficar só no PC (C:\Users\guilh\Prumo\apostilas).
-- O app move a pasta na primeira abertura (apostilas.mover) e depois liga as que faltarem às aulas.
INSERT INTO preferencias (chave, valor) VALUES ('apostilas.pasta', 'C:\Users\guilh\Prumo\apostilas')
  ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor;
INSERT INTO preferencias (chave, valor) VALUES ('apostilas.mover', 'C:\Users\guilh\OneDrive\Desktop\Magistratura\VerLex-Apostilas')
  ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor;
DELETE FROM preferencias WHERE chave = 'apostilas.sync';
