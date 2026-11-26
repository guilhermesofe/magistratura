const { chromium } = require("playwright"); const fs = require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage(); p.on("pageerror",e=>console.log("ERR",e.message));
await p.goto("http://localhost:8765/cap.html");await p.waitForFunction(()=>window.ok,null,{timeout:900000});
const r=await p.evaluate(()=>window.res); fs.writeFileSync("tampa.json",JSON.stringify(r)); console.log("linhas",r.linhas.length,"segs",r.linhas.reduce((a,s)=>a+s.length,0)); await b.close();})();
