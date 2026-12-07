/**
 * Prumo — ponte de sincronização PC ↔ celular pelo Google Drive.
 * Guarda tudo no arquivo "prumo-sync.json", na pasta "Prumo" do seu Drive.
 *
 * Como instalar (uma vez só):
 * 1. Abra https://script.google.com (logado como guilhermesofe) → Novo projeto.
 * 2. Apague o que estiver lá, cole este arquivo inteiro e troque a SENHA abaixo por uma frase sua.
 * 3. Implantar → Nova implantação → tipo "App da Web" → Executar como: Eu; Quem pode acessar: Qualquer pessoa → Implantar.
 * 4. Autorize o acesso ao Drive. Copie o link do app da Web (termina em /exec).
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
  return json_(ler_());
}

function doPost(e) {
  const corpo = JSON.parse(e.postData.contents || "{}");
  if (corpo.k !== SENHA) return json_({ erro: "senha errada" });
  if (corpo.parte === "backup") return json_(backup_(corpo));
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
