// Folha de resposta: quebra o texto em linhas físicas, como na folha manuscrita da prova.
/** Quebra por palavras em linhas de até `largura` caracteres, respeitando os parágrafos. */
export function linhasFisicas(texto: string, largura: number): string[] {
  const out: string[] = [];
  for (const par of texto.split("\n")) {
    if (!par) { out.push(""); continue; }
    let linha = "";
    for (const palavra of par.split(/ +/)) {
      let p = palavra;
      while (p.length > largura) { // palavra maior que a linha: corta
        if (linha) { out.push(linha); linha = ""; }
        out.push(p.slice(0, largura)); p = p.slice(largura);
      }
      if (!linha) linha = p;
      else if (linha.length + 1 + p.length <= largura) linha += " " + p;
      else { out.push(linha); linha = p; }
    }
    out.push(linha);
  }
  return out;
}
