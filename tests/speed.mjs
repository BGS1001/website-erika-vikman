// Speed on a slow phone: node tests/speed.mjs <address> [--lighthouse | --lighthouse-only] [--only=home,tour] [--rtt=150]
// Slow 4G: 1.6 Mbit/s down, 750 kbit/s up, 150 ms to the server; processor four times slower. Median of three loads, cold cache.
import { devices, launch } from './browser.mjs';
import { TYPES } from './pages.mjs';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [base, ...o] = process.argv.slice(2), only = o.find(a => a.startsWith('--only='))?.slice(7).split(','), rtt = +(o.find(a => a.startsWith('--rtt='))?.slice(6) || 150), LH = o.some(a => a.startsWith('--lighthouse')), ONLY_LH = o.includes('--lighthouse-only');
const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], list = Object.entries(TYPES).filter(([k]) => !['finnish', 'album'].includes(k) && (!only || only.includes(k)));
const b = ONLY_LH ? null : await launch(), rows = [];
if (b) for (const [type, path] of list) {
  const R = { fcp: [], lcp: [], cls: [], inp: [], kb: [], cpu: [] }; let what = '';
  for (let i = 0; i < 3; i++) {
    const c = await b.newContext({ ...devices['Pixel 7'], locale: 'en-GB' }), t = await c.newPage(), s = await c.newCDPSession(t); let bytes = 0; await s.send('Network.enable'); s.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
    await s.send('Network.emulateNetworkConditions', { offline: false, latency: rtt, downloadThroughput: 1.6e6 / 8, uploadThroughput: 75e4 / 8 }); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await t.addInitScript(() => { window.__m = { lcp: 0, cls: 0, inp: 0, el: '' }; new PerformanceObserver(l => { for (const e of l.getEntries()) { __m.lcp = e.startTime; __m.el = (e.element?.tagName || '') + ' ' + (e.element?.closest('[class]')?.className || '').slice(0, 30) + ' ' + (e.url || '').split('/').pop(); } }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) __m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.interactionId) __m.inp = Math.max(__m.inp, e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); });
    await t.goto(base + path, { waitUntil: 'load', timeout: 60000 }); await t.waitForTimeout(1800); const first = await t.evaluate(() => ({ ...__m, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0 })); what = first.el; const kb = bytes / 1024;
    // read the page the way a thumb does, then touch what there is to touch
    const H = await t.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < Math.min(H, 9000); y += 500) { await t.evaluate(v => scrollTo({ top: v, behavior: 'instant' }), y); await t.waitForTimeout(120); } await t.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await t.waitForTimeout(400);
    for (const q of ['[data-side]', '[data-menu-open]', '.menu [data-shut]', '[data-filter] button:nth-child(2)', '[data-plus]', '.size:not(:disabled)', '[data-play]', '.pick__one input:not(:disabled)', '[data-add-picked]', '.loop__frame']) { const l = t.locator(q).first(); if (await l.count() && await l.isVisible().catch(() => false)) { try { await l.tap({ timeout: 2500 }); } catch { /* not on this page type */ } await t.waitForTimeout(700); } }
    const end = await t.evaluate(() => __m); R.fcp.push(first.fcp);
    // the same sum on every page: when it takes longer than usual something else is using the processor and INP is not to be believed
    R.cpu.push(await t.evaluate(() => { const a = performance.now(); let x = 0; for (let i = 0; i < 4e6; i++) x += Math.sqrt(i); return performance.now() - a + x * 0; })); R.lcp.push(first.lcp); R.cls.push(end.cls); R.inp.push(end.inp); R.kb.push(kb); await c.close();
  }
  const r = { type, fcp: med(R.fcp), lcp: med(R.lcp), cls: med(R.cls), inp: med(R.inp), kb: med(R.kb), cpu: med(R.cpu), what }; rows.push(r); console.log(type.padEnd(9), `FCP ${(r.fcp / 1000).toFixed(2)} s  LCP ${(r.lcp / 1000).toFixed(2)} s  CLS ${r.cls.toFixed(3)}  INP ${Math.round(r.inp)} ms  ${Math.round(r.kb)} KB  sum ${Math.round(r.cpu)} ms  ${r.what}`, r.lcp > 2500 || r.cls > .1 || r.inp > 200 ? '  <-- over' : '');
}
await b?.close();
if (LH) {
  const cli = process.env.LIGHTHOUSE || 'C:/Users/35385/Website - Chuss Igor/tools/.npm/node_modules/lighthouse/cli/index.js'; if (!existsSync(cli)) throw new Error('No Lighthouse. Set LIGHTHOUSE to its cli/index.js'); const dir = mkdtempSync(join(tmpdir(), 'lh-'));
  for (const [type, path] of list) { const S = []; for (let i = 0; i < 3; i++) { const f = join(dir, `${type}-${i}.json`); spawnSync(process.execPath, [cli, base + path, '--quiet', '--no-enable-error-reporting', '--output=json', `--output-path=${f}`, '--chrome-flags=--headless=new', '--only-categories=performance,accessibility,best-practices,seo'], { stdio: 'ignore', timeout: 180000 }); if (existsSync(f)) { const j = JSON.parse(readFileSync(f, 'utf8')); S.push({ p: j.categories.performance.score * 100, a: j.categories.accessibility.score * 100, b: j.categories['best-practices'].score * 100, s: j.categories.seo.score * 100, lcp: j.audits['largest-contentful-paint'].numericValue, tbt: j.audits['total-blocking-time'].numericValue, cpu: j.environment.benchmarkIndex, low: Object.values(j.audits).filter(x => x.score !== null && x.score < .9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'manual').map(x => x.id) }); } await new Promise(r => setTimeout(r, 1500)); } if (S.length) console.log('Lighthouse', type.padEnd(9), `performance ${med(S.map(x => x.p)).toFixed(0)}  accessibility ${med(S.map(x => x.a)).toFixed(0)}  practices ${med(S.map(x => x.b)).toFixed(0)}  seo ${med(S.map(x => x.s)).toFixed(0)}  LCP ${(med(S.map(x => x.lcp)) / 1000).toFixed(2)} s  TBT ${med(S.map(x => x.tbt)).toFixed(0)} ms  machine ${med(S.map(x => x.cpu)).toFixed(0)}  (${S.length} runs)  ${S[0].low.join(' ')}`); else console.log('Lighthouse', type, 'did not run'); }
}
