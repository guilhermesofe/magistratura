/**
 * Prumo — ponte de sincronização PC ↔ celular pelo Google Drive.
 * Guarda tudo no arquivo "prumo-sync.json", na pasta "Prumo" do seu Drive.
 *
 * Como instalar (uma vez só):
 * 1. Abra https://script.google.com (logado como guilhermesofe) → Novo projeto.
 * 2. Apague o que estiver lá, cole este arquivo inteiro e troque a SENHA abaixo por uma frase sua.
 * 3. Implantar → Nova implantação → tipo "App da Web" → Executar como: Eu; Quem pode acessar: Qualquer pessoa → Implantar.
 * 4. Autorize o acesso ao Drive. Copie o link do app da Web (termina em /exec).
 * Para ATUALIZAR depois (o link continua o mesmo): cole a versão nova por cima, ponha de volta a sua SENHA, salve e vá em
 *    Implantar → Gerenciar implantações → lápis (editar) → Versão: Nova versão → Implantar.
 * 5. No Prumo do PC e no celular, cole:  <link>?k=<SENHA>
 */
const SENHA = "TROQUE-ESTA-FRASE";

function arquivo_() {
  const pastas = DriveApp.getFoldersByName("Prumo");
  const pasta = pastas.hasNext() ? pastas.next() : DriveApp.createFolder("Prumo");
  const arqs = pasta.getFilesByName("prumo-sync.json");
  return arqs.hasNext() ? arqs.next() : pasta.createFile("prumo-sync.json", "{}", "application/json");
}
function ler_() { try { return JSON.parse(arquivo_().getBlob().getDataAsString()); } catch (e) { return {}; } }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  if (!e.parameter || e.parameter.k !== SENHA) return json_({ erro: "senha errada" });
  if (e.parameter.galeria) { const f = achar_("indice.json"); return texto_(f ? f.getBlob().getDataAsString() : '{"salas":[]}'); }
  if (e.parameter.foto) { const f = achar_(nome_(e.parameter.foto) + ".json"); return f ? texto_(f.getBlob().getDataAsString()) : json_({ erro: "foto não encontrada" }); }
  return json_(ler_());
}

function doPost(e) {
  const corpo = JSON.parse(e.postData.contents || "{}");
  if (corpo.k !== SENHA) return json_({ erro: "senha errada" });
  if (corpo.parte === "backup") return json_(backup_(corpo));
  if (corpo.parte === "foto") { guardar_(nome_(corpo.nome) + ".json", corpo.dados); return json_({ ok: true }); }
  if (corpo.parte === "sala") return json_(sala_(corpo.sala));
  if (corpo.parte !== "pc" && corpo.parte !== "celular") return json_({ erro: "parte inválida" });
  const trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    const tudo = ler_();
    tudo[corpo.parte] = Object.assign({}, corpo.dados, { em: new Date().toISOString() });
    arquivo_().setContent(JSON.stringify(tudo));
    return json_(tudo);
  } finally { trava.releaseLock(); }
}

// Galeria no celular: fotos 360° das salas, na pasta Prumo/galeria (o PC manda; o celular só lê).
function texto_(t) { return ContentService.createTextOutput(t).setMimeType(ContentService.MimeType.JSON); }
function nome_(n) { return String(n).replace(/[^\w-]/g, "").slice(0, 80); }
function pastaGaleria_() {
  const prumo = arquivo_().getParents().next();
  const ps = prumo.getFoldersByName("galeria");
  return ps.hasNext() ? ps.next() : prumo.createFolder("galeria");
}
function achar_(nome) { const a = pastaGaleria_().getFilesByName(nome); return a.hasNext() ? a.next() : null; }
function guardar_(nome, dados) {
  const f = achar_(nome);
  if (f) f.setContent(dados); else pastaGaleria_().createFile(nome, dados, "application/json");
}
function sala_(s) {
  const trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    const f = achar_("indice.json");
    const ind = f ? JSON.parse(f.getBlob().getDataAsString()) : { salas: [] };
    ind.salas = ind.salas.filter(function (x) { return x.id !== s.id; }).concat([s]);
    guardar_("indice.json", JSON.stringify(ind));
    return { ok: true };
  } finally { trava.releaseLock(); }
}

// Backup semanal do banco do PC: pasta Prumo/backup, só as 4 cópias mais novas.
function backup_(corpo) {
  const prumo = arquivo_().getParents().next();
  const ps = prumo.getFoldersByName("backup");
  const pasta = ps.hasNext() ? ps.next() : prumo.createFolder("backup");
  const blob = Utilities.newBlob(Utilities.base64Decode(corpo.dados), "application/octet-stream", corpo.nome);
  pasta.createFile(blob);
  const lista = [];
  const it = pasta.getFiles();
  while (it.hasNext()) lista.push(it.next());
  lista.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  lista.slice(4).forEach(function (f) { f.setTrashed(true); });
  return { ok: true, guardados: Math.min(lista.length, 4) };
}
