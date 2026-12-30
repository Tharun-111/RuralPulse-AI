const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, 'site');
const files = {'/':'index.html','/index.html':'index.html','/app.js':'app.js','/domain.js':'domain.js','/style.css':'style.css'};
const mime = {'.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css; charset=UTF-8'};
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'});return res.end();}
  if(url.pathname==='/api/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(req.method==='HEAD'?undefined:JSON.stringify({status:'ok',project:'RuralPulse AI'}));}
  if(!Object.hasOwn(files,url.pathname)){res.writeHead(404);return res.end('Not found');}
  const file=path.join(root,files[url.pathname]);res.writeHead(200,{'Content-Type':mime[path.extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
  if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
});
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('RuralPulse AI demo ready'));
