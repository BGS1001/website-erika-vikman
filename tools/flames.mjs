// Draws the tileable band of flames and the two flame caps of the main button.
// The licks follow the emblem and the flames tattooed on her hand: round valleys, a belly, a tip that curls over.
import { writeFileSync } from 'node:fs';
const r = n => Math.round(n);
function band(licks, H, v) {
  let x = 0, d = `M0 ${H}V${v}`;
  const c = (...n) => { d += 'C' + n.map(r).join(' '); };
  for (const [w, h, lean] of licks) {
    const xb = x + w, m = x + w / 2, s = Math.sign(lean) || 1, tx = m + lean, ty = v - h;
    const lx = m - w * (s > 0 ? .23 : .11) - lean * .16, rx = m + w * (s > 0 ? .11 : .23) - lean * .16, by = v - h * .4;
    c(x + w * .2, v, lx, by + h * .24, lx, by);                                   // valley up to the belly
    c(lx, by - h * .24, tx - lean * .5, ty + h * .26, tx, ty);                    // belly to the tip, curling over
    c(tx - lean * .42, ty + h * .3, rx, by - h * .16, rx, by);                    // down the other side
    c(rx, by + h * .26, xb - w * .2, v, xb, v);
    x = xb;
  }
  return { d: d + `V${H}z`, w: x };
}
const a = band([[104, 92, 34], [76, 48, -20], [118, 160, -44], [84, 74, 28], [112, 132, 46], [70, 42, -18], [126, 186, 40], [88, 66, -32], [110, 122, -42], [92, 88, 30], [100, 146, 38], [80, 56, -24]], 240, 200);
const b = band([[120, 84, -40], [96, 140, 36], [130, 70, 44], [112, 170, -42], [104, 96, 34], [126, 60, -30], [118, 128, 46], [94, 80, -28]], 240, 210);
const svg = (p, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${p}"/></svg>`;
writeFileSync('static/img/flames-a.svg', svg(a.d, a.w, 240));
writeFileSync('static/img/flames-b.svg', svg(b.d, b.w, 240));
// button cap: three tips, the middle one longest, as on the Sinners Club oval
const cap = 'M64 0C50 1 38 6 16 4C32 9 42 13 39 20C36 26 20 27 0 28C20 29 36 30 39 36C42 43 32 47 16 52C38 50 50 55 64 56z';
writeFileSync('static/img/cap.svg', svg(cap, 64, 56));
console.log(a.w, b.w);
