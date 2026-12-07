import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const names = new Map([
 ["/","index.html"],["/index.html","index.html"],["/styles.css","styles.css"],
 ...["app","curriculum","lessons","practice","python-worker"].map(name=>["/"+name+".js",name+".js"])
]);
const types={html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"text/javascript; charset=utf-8"};
const csp="default-src 'none'; script-src 'self' https://cdn.jsdelivr.net 'wasm-unsafe-eval'; style-src 'self' https://fonts.googleapis.com https://cdn.jsdelivr.net 'unsafe-inline'; font-src https://fonts.gstatic.com; connect-src 'self' https://cdn.jsdelivr.net; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
const workerCsp="default-src 'none'; script-src https://cdn.jsdelivr.net 'wasm-unsafe-eval'; connect-src https://cdn.jsdelivr.net; worker-src 'none'";
const server=createServer(async(req,res)=>{
 const file=names.get((req.url||"").split("?")[0]);
 if(!file||!["GET","HEAD"].includes(req.method)){res.writeHead(404).end("Not found");return}
 try{
  const body=await readFile(new URL("./dist/"+file,import.meta.url));
  res.writeHead(200,{"Content-Type":types[file.split(".").at(-1)],"Content-Security-Policy":file==="python-worker.js"?workerCsp:csp,"X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});
  res.end(req.method==="HEAD"?undefined:body);
 }catch(error){console.error(error);res.writeHead(500).end("Unable to serve this file")}
});
const port=Number(process.env.PYTHON_STUDIO_PORT||4173);
server.listen(port,"127.0.0.1",()=>console.log("Python Studio at http://127.0.0.1:"+port));