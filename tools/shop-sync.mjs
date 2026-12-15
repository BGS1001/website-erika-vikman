// Takes prices, sizes and stock from the shop's open product feed. Run: npm run shop
// Writes data/products.json and says what changed, so a new or vanished product is never missed.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const FEED = 'https://sinnersclub.fi/products.json?limit=250';
const FILE = 'data/products.json';
const own = JSON.parse(readFileSync('data/products-text.json', 'utf8'));
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { items: [] };
const offline = process.argv[2];                                   // a saved feed file, for tests
const feed = offline ? JSON.parse(readFileSync(offline, 'utf8')) : await (async () => {
  const r = await fetch(FEED, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`Shop feed answered ${r.status}. Nothing was changed.`);
  return r.json();
})();
const items = feed.products.map(p => ({
  handle: p.handle,
  title: p.title,
  added: p.published_at.slice(0, 10),
  option: p.options[0]?.name === 'Title' ? '' : 'size',
  variants: p.variants.map(v => ({ id: v.id, name: v.title === 'Default Title' ? 'One size' : v.title, price: Number(v.price), stock: !!v.available })),
  images: p.images.length
}));
if (!items.length) throw new Error('The feed is empty. Nothing was changed.');
const missing = items.filter(i => !own.items[i.handle]), gone = Object.keys(own.items).filter(h => !items.some(i => i.handle === h));
for (const i of items) {
  const b = old.items.find(o => o.handle === i.handle); if (!b) { if (old.items.length) console.log('new      ', i.handle); continue; }
  for (const v of i.variants) {
    const w = b.variants.find(x => x.id === v.id); if (!w) continue;
    if (w.price !== v.price) console.log('price    ', i.handle, v.name, w.price, '->', v.price);
    if (w.stock !== v.stock) console.log(v.stock ? 'back     ' : 'sold out ', i.handle, v.name);
  }
}
writeFileSync(FILE, JSON.stringify({ taken: new Date().toISOString().slice(0, 10), currency: 'EUR', items }, null, 1));
console.log(`${items.length} products, ${items.filter(i => i.variants.some(v => v.stock)).length} in stock, snapshot ${new Date().toISOString().slice(0, 10)}`);
if (missing.length) console.log('No text yet in data/products-text.json:', missing.map(i => i.handle).join(', '));
if (gone.length) console.log('Text but no product in the shop:', gone.join(', '));
