// Serves dist/ the way Vercel does: clean addresses, redirects from vercel.json, 404 page, brotli. npm run serve [port]
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';
import { extname, join, normalize } from 'node:path';
const ROOT = process.argv[3] || 'dist', PORT = +process.argv[2] || 4173;
const conf = existsSync('vercel.json') ? JSON.parse(readFileSync('vercel.json', 'utf8')) : { redirects: [] };
const rules = conf.redirects.map(r => { const keys = []; const re = new RegExp('^' + r.source.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:(\w+)(\\?\*|\*)?/g, (_, k, star) => { keys.push(k); return star ? '(.*)' : '([^/]+)'; }).replace('/(.*)', '(?:/(.*))?') + '$'); return { ...r, re, keys }; });
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.ics': 'text/calendar', '.webmanifest': 'application/manifest+json' };
const packed = new Map();
export const server = createServer((q, a) => {
  const u = new URL(q.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  for (const r of rules) { const m = p.match(r.re); if (m) { let to = r.destination; r.keys.forEach((k, i) => { to = to.replace(new RegExp(`:${k}\\*?`), m[i + 1] || ''); }); const s = u.search && to.includes('?') ? '&' + u.search.slice(1) : u.search; a.writeHead(308, { location: to + s }); return a.end(); } }
  if (p.endsWith('.html')) { a.writeHead(308, { location: p.replace(/(\/index)?\.html$/, '') || '/' }); return a.end(); }
  if (p.length > 1 && p.endsWith('/')) { a.writeHead(308, { location: p.slice(0, -1) + u.search }); return a.end(); }
  const base = join(ROOT, normalize(p)); let f = [base, base + '.html', join(base, 'index.html')].find(x => existsSync(x) && statSync(x).isFile()), code = 200;
  if (!f) { f = join(ROOT, '404.html'); code = 404; }
  const ext = extname(f), buf = readFileSync(f), h = { 'content-type': TYPE[ext] || 'application/octet-stream', 'cache-control': /^\/(img|fonts|assets|video)\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  const range = q.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (range && ext === '.mp4') { const s = +range[1] || 0, e = range[2] ? +range[2] : buf.length - 1; a.writeHead(206, { ...h, 'content-range': `bytes ${s}-${e}/${buf.length}`, 'accept-ranges': 'bytes', 'content-length': e - s + 1 }); return a.end(buf.subarray(s, e + 1)); }
  if (/html|javascript|json|svg|xml|text/.test(h['content-type']) && /br/.test(q.headers['accept-encoding'] || '')) { const k = f + statSync(f).mtimeMs; if (!packed.has(k)) packed.set(k, brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } })); a.writeHead(code, { ...h, 'content-encoding': 'br' }); return a.end(packed.get(k)); }
  a.writeHead(code, { ...h, 'content-length': buf.length, 'accept-ranges': 'bytes' }); a.end(buf);
});
server.listen(PORT, () => console.log(`http://localhost:${PORT}`));
