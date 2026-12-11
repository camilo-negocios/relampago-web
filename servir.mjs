// Vista local: node servir.mjs → http://localhost:8000 y http://localhost:8000/admin.html
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };

http.createServer((req, res) => {
  let ruta = req.url.split('?')[0];
  if (/^\/(admin(\.html)?)?\/?$/.test(ruta)) ruta = '/index.html';
  const archivo = path.join(raiz, path.normalize(ruta));
  if (!archivo.startsWith(raiz) || !fs.existsSync(archivo)) { res.writeHead(404); return res.end('No encontrado'); }
  res.writeHead(200, { 'Content-Type': (tipos[path.extname(archivo)] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(archivo).pipe(res);
}).listen(process.env.PORT || 8000);
