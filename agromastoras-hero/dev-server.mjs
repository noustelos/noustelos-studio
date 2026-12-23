// Μόνο για τοπική δοκιμή: σερβίρει τον φάκελο και σώζει τις στατικές εικόνες που βγάζει η ίδια η σκηνή.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url)), type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };
createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST' && /^\/__save\/[\w-]+\.webp$/.test(u.pathname)) {
    const b = []; for await (const c of q) b.push(c);
    await writeFile(join(root, 'img', u.pathname.split('/').pop()), Buffer.concat(b)); return r.end('ok');
  }
  try {
    const p = normalize(decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
    if (p.includes('..')) throw 0;
    const f = await readFile(join(root, p)); r.writeHead(200, { 'content-type': type[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(f);
  } catch { r.writeHead(404); r.end('404'); }
}).listen(4173, '127.0.0.1');
