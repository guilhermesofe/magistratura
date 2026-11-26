import http from "http"; import fs from "fs"; import path from "path";
const R = "/home/user/magistratura", S = process.argv[2];
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".glb": "model/gltf-binary" };
http.createServer((q, s) => { const u = decodeURIComponent(q.url.split("?")[0]);
  const f = (["/render.html","/insp.html","/dentro.html","/vt.html","/cap.html","/lumv.html","/lumv2.html"].includes(u) || u.startsWith("/constitucional-1-parte")) ? path.join(S, u.slice(1)) : path.join(R, u);
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); s.end(d); });
}).listen(8765);
