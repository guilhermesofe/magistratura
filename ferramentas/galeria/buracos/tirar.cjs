const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}); const p=await b.newPage({viewport:{width:1280,height:800}});
p.on("pageerror",e=>console.log("ERR",e.message)); p.on("console",m=>{if(m.type()==="error")console.log("CON",m.text())});
await p.goto("http://localhost:8766/ver.html"+(process.argv[3]||"")); await p.waitForFunction(()=>window.ok||window.erro,null,{timeout:600000});
console.log(await p.evaluate(()=>window.erro||JSON.stringify(window.caixa)));
const vistas=JSON.parse(process.argv[2]);
for(const [nome,x,z,yaw,pitch,fov,yy] of vistas){const y=await p.evaluate(([x,z,yaw,pitch,fov,yy])=>window.vista(x,z,yaw,pitch,fov,yy),[x,z,yaw,pitch,fov??70,yy??null]); await p.screenshot({path:nome+".png"}); console.log(nome,y);}
await b.close();})();
