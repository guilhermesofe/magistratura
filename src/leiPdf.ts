import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { htmlDeLinhasPdf } from "./lei";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Texto de um PDF de lei, linha a linha por página (agrupando os pedaços pela altura na página). */
export async function htmlDoPdf(bytes: ArrayBuffer): Promise<string> {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
  const paginas: string[][] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const conteudo = await (await doc.getPage(n)).getTextContent();
    const porY = new Map<number, { x: number; s: string }[]>();
    for (const it of conteudo.items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const y = Math.round(it.transform[5] / 2) * 2;
      porY.set(y, [...(porY.get(y) ?? []), { x: it.transform[4], s: it.str }]);
    }
    paginas.push([...porY.entries()].sort((a, b) => b[0] - a[0]).map(([, l]) => l.sort((a, b) => a.x - b.x).map((p) => p.s).join(" ")));
  }
  await doc.destroy();
  return htmlDeLinhasPdf(paginas);
}
