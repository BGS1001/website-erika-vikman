// Is the live site the same as the local build? node tests/live.mjs <address> [dist]
// Compares every page and script byte for byte and the size of every other file. Goes slowly: a fast loop trips the host's bot protection.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const [base, OUT = 'dist'] = process.argv.slice(2), wait = ms => new Promise(r => setTimeout(r, ms)), bad = [];
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(OUT), text = files.filter(f => /\.(html|js|json|xml|txt|svg|ics|webmanifest)$/.test(f)), other = files.filter(f => !text.includes(f));
// pictures weigh the most and never change by themselves: every twelfth one is enough
const sample = other.filter((f, i) => i % 12 === 0 || /video|fonts|files/.test(f)); let n = 0;
for (const f of [...text, ...sample]) {
  const p = '/' + relative(OUT, f).replace(/\\/g, '/'), u = p.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/', whole = text.includes(f);
  const r = await fetch(base + u, { method: whole ? 'GET' : 'HEAD', redirect: 'manual' }); n++;
  if (r.headers.get('x-vercel-mitigated')) { console.log(`The host asks for a pause after ${n} requests (${u}). Stopped.`); process.exitCode = 2; break; }
  if (r.status !== (p === '/404.html' ? 404 : 200) && !(p === '/404.html' && r.status === 200)) bad.push(`${u}: ${r.status}`);
  else if (whole) { if (Buffer.compare(Buffer.from(await r.arrayBuffer()), readFileSync(f))) bad.push(`${u}: differs`); }
  else if (+r.headers.get('content-length') !== statSync(f).size) bad.push(`${u}: ${r.headers.get('content-length')} bytes, here ${statSync(f).size}`);
  await wait(700);
}
console.log(`${n} of ${files.length} files compared (${text.length} texts in full, ${sample.length} others by size), ${bad.length} differ`); bad.slice(0, 40).forEach(x => console.log(x)); if (bad.length) process.exitCode = 1;
