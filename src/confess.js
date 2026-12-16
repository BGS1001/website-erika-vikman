// The confessional: her face flies together out of pieces. Type a sin and the picture breaks into a grille of dots
// that spells it; burn it, it is gone and the picture is whole again.
// Everything happens on this device. Loaded only when the visitor comes near.
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 r,fit,mid;uniform sampler2D face,txt;uniform float open,burn,t,cell,grid;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 shot(vec2 q){return texture2D(face,(q/r-.5)*fit+mid).rgb;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);vec3 ink=vec3(.086,.075,.059),res=ink;
 if(open<1.){
  // the photograph in pieces: each flies in from its own side, turning, and drops into its place
  float S=r.x/5.;vec2 home=floor(px/S),last=floor((r-1.)/S);
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
   vec2 id=home+vec2(float(i),float(j));if(id.x<0.||id.y<0.||id.x>last.x||id.y>last.y)continue;
   float n=h(id),q=clamp((open-n*.6)/.4,0.,1.);if(q<=0.)continue;
   float way=(1.-q)*(1.-q)*(1.-q),a=(n-.5)*5.*way;
   vec2 at=(id+.5)*S+vec2(cos(n*40.),sin(n*40.))*way*S*1.4,d=mat2(cos(a),-sin(a),sin(a),cos(a))*(px-at)/(1.-.55*way);
   float e=max(abs(d.x),abs(d.y));if(e>S*.5+.5)continue;
   res=way>.002&&e>S*.5-cell*.3?vec3(.945,.886,.235):shot((id+.5)*S+d);
  }
 }else res=shot(px);
 vec2 g=px/cell;float o=mod(floor(g.y),2.)*.5;g.x+=o;
 vec2 id=floor(g),c=(id+.5-vec2(o,0.))*cell;float n=h(id),d=length(px-c)/cell;
 if(grid>0.){
  vec3 far=shot(c);float lum=dot(far,vec3(.3,.59,.11));
  // at .8 the dots cover everything: the grille grows out of the whole picture
  float size=mix(.8,mix(.12,.6,sqrt(lum))*(1.-.62*(1.-burn)),grid);
  res=mix(ink,mix(res,far,grid),smoothstep(size,size-1.4/cell,d));
 }
 float lift=burn*burn*(.25+n)*r.y*.55;vec2 q=c+vec2(sin(n*40.+t*5.)*cell*3.*burn,lift);
 float a=q.y<r.y?texture2D(txt,q/r).a:0.;float life=smoothstep(n*.65,n*.65+.35,burn);
 float s2=a*.56*(1.-life);vec3 fire=mix(vec3(.945,.886,.235),vec3(.91,.27,.11),clamp(life*1.6+burn*.4,0.,1.));
 res=mix(res,fire,smoothstep(s2,s2-1.4/cell,d)*step(.02,s2));
 gl_FragColor=vec4(res,1.);}`;

export default function confess(box, { W, say, tell, soft, calm }) {
  const $ = (s, e = box) => e.querySelector(s), form = $('[data-confess-form]'), after = $('[data-confess-after]'), stage = $('.confess__stage'), cv = $('canvas', stage);
  const F = form.elements; let gl, U = {}, tex = {}, on = 0, burn = 0, grid = 0, opened = 0, started = 0, due = false, visible = false, raf = 0, dpr = 1, dirty = true;
  const txt = document.createElement('canvas'), tc = txt.getContext('2d', { willReadFrequently: true });

  /* ---- the grille ---- */
  function setup(img) {
    gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['r', 'fit', 'mid', 'face', 'txt', 'open', 'burn', 't', 'cell', 'grid']) U[k] = gl.getUniformLocation(p, k);
    const make = (unit, src) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
    txt.width = txt.height = 2; tex.face = make(0, img); tex.txt = make(1, txt); gl.uniform1i(U.face, 0); gl.uniform1i(U.txt, 1);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; box.classList.remove('is-live'); });
    return true;
  }
  let ratio = 16 / 9;
  function size() {
    if (!gl) return; dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr); if (cv.width === w && cv.height === h) return;
    cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U.r, w, h); gl.uniform1f(U.cell, Math.max(7, Math.min(13, stage.clientWidth / 62)) * dpr);
    const s = w / h; const fx = s > ratio ? 1 : s / ratio, fy = s > ratio ? ratio / s : 1; gl.uniform2f(U.fit, fx, fy); gl.uniform2f(U.mid, .5, Math.min(1 - fy / 2, Math.max(fy / 2, .48)));
    words(F.sin.value);
  }
  // the sin, set in her blackletter, becomes dots
  function words(s) {
    if (!gl) return; txt.width = cv.width; txt.height = cv.height; s = s.trim(); on = s ? 1 : 0; dirty = true;
    if (s) {
      const W0 = txt.width * .88; let px = txt.height * .34, L;
      for (; px > 18; px *= .92) { tc.font = `400 ${px}px Consent, serif`; L = []; let cur = ''; for (const w of s.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (tc.measureText(n).width > W0 && cur) { L.push(cur); cur = w; } else cur = n; } L.push(cur); if (L.length * px * .98 < txt.height * .8 && L.every(l => tc.measureText(l).width <= W0)) break; }
      tc.textAlign = 'center'; tc.textBaseline = 'middle'; tc.fillStyle = '#fff'; L.forEach((l, i) => tc.fillText(l, txt.width / 2, txt.height / 2 + (i - (L.length - 1) / 2) * px * .98));
    }
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txt);
  }
  function frame(now) {
    raf = 0; if (!gl || !visible) return; const quiet = calm();
    if (due && !started) started = now; opened = quiet ? 1 : started ? Math.min(1, (now - started) / 3200) : 0;
    grid = quiet || Math.abs(on - grid) < .01 ? on : grid + (on - grid) * .12;
    gl.uniform1f(U.open, opened); gl.uniform1f(U.burn, burn); gl.uniform1f(U.grid, grid); gl.uniform1f(U.t, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // a whole, still photograph costs nothing: draw only while something moves
    if ((due && opened < 1) || burn || grid !== on || dirty) { dirty = false; go(); }
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  // half of it on screen: it assembles; once it has left altogether it will do it again
  const replay = () => { due = true; started = 0; go(); };
  const img = new Image(); img.src = box.dataset.face;
  img.decode().then(() => document.fonts.load('80px Consent')).then(() => {
    ratio = img.naturalWidth / img.naturalHeight; try { if (!setup(img)) return; } catch { gl = null; return; }
    size(); box.classList.add('is-live'); new ResizeObserver(() => { size(); go(); }).observe(stage);
    new IntersectionObserver(([x]) => {
      visible = x.isIntersecting; if (!visible) { due = false; started = 0; dirty = true; return; }
      if (!due && x.intersectionRatio >= .5) replay(); else go();
    }, { threshold: [0, .5] }).observe(stage);
  }).catch(() => {});
  stage.addEventListener('click', replay);

  /* ---- sin, fire, answer ---- */
  let wait; F.sin.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { words(F.sin.value); go(); }, 60); });
  F.sin.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async e => {
    e.preventDefault(); const sin = F.sin.value.trim(), who = F.who.value.trim(); if (!sin) return; F.sin.blur(); F.who.blur(); clearTimeout(wait); words(sin); go();
    stage.scrollIntoView({ block: 'nearest', behavior: soft.matches || calm() ? 'auto' : 'smooth' });
    const ms = calm() ? 0 : soft.matches ? 2600 : 1900, t0 = performance.now();
    await new Promise(ok => { const step = () => { burn = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; go(); burn < 1 && gl ? requestAnimationFrame(step) : ok(); }; step(); });
    form.hidden = true; after.hidden = false; $('[data-answer]').textContent = W.answers[Math.floor(Math.random() * W.answers.length)];
    F.sin.value = ''; words(''); burn = 0; await card(sin, who).catch(() => {}); after.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  });
  $('[data-again]').addEventListener('click', () => { after.hidden = true; form.hidden = false; F.sin.focus(); });

  /* ---- the card: everything but the sin ---- */
  const C = $('[data-card]'), load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  async function card(sin, who) {
    const c = C.getContext('2d'), [w, h] = [C.width, C.height], sinner = document.documentElement.classList.contains('sinner');
    const up = sinner ? '#E8451C' : '#3A9FD4', down = sinner ? '#16130F' : '#E8451C', onDown = sinner ? '#F3EEE2' : '#16130F', name = sinner ? '#16130F' : '#E8451C';
    const [fig, logo, fl] = await Promise.all([load('/img/saint-1024.webp'), load('/img/logo-1600.webp'), load('/img/flames-a.svg'), document.fonts.load('120px Consent'), document.fonts.load('900 60px Archivo')]);
    c.fillStyle = up; c.fillRect(0, 0, w, h);
    const path = document.querySelector('.halo path').getAttribute('d'); c.save(); c.translate(w / 2, 560); c.scale(.36, .36); c.fillStyle = '#F1E23C'; c.fill(new Path2D(path), 'evenodd'); c.restore();
    const tinted = (im, col, W1, H1) => { const x = document.createElement('canvas'); x.width = W1; x.height = H1; const k = x.getContext('2d'); k.drawImage(im, 0, 0, W1, H1); k.globalCompositeOperation = 'source-in'; k.fillStyle = col; k.fillRect(0, 0, W1, H1); return x; };
    c.drawImage(tinted(logo, name, 980, 299), 50, 110); c.drawImage(fig, -20, 250, 1120, 1400);
    const f = tinted(fl, down, 1160 * 1.2, 240 * 1.2); c.drawImage(f, -120, 1120); c.fillStyle = down; c.fillRect(0, 1400, w, h - 1400);
    c.fillStyle = onDown; c.textBaseline = 'alphabetic'; let px = 150; do c.font = `400 ${px -= 4}px Consent`; while (c.measureText('I will never confess').width > 940); c.fillText('I will never confess', 66, 1530);
    // the sin, redacted: bars as long as its words, and nothing under them
    c.font = '900 54px Archivo'; let x = 70, y = 1600; for (const word of sin.split(/\s+/)) { const l = Math.min(900, c.measureText(word).width); if (x + l > 1010) { x = 70; y += 66; if (y > 1680) break; } c.fillRect(x, y, l, 44); x += l + 20; }
    c.font = '900 62px Archivo'; const d = new Date(), day = W.lang === 'fi' ? `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    c.fillText((who || W.sinner).toUpperCase(), 66, 1812); c.font = '500 36px Archivo'; c.fillText(`Sinners Club, ${day}`, 68, 1866);
  }
  const file = () => new Promise(ok => C.toBlob(b => ok(new File([b], 'never-confess.jpg', { type: 'image/jpeg' })), 'image/jpeg', .9));
  const save = async () => { const f = await file(), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); tell(W.card_done); };
  const share = $('[data-share]'), probe = new File([new Blob(['x'])], 'x.jpg', { type: 'image/jpeg' });
  if (!navigator.canShare?.({ files: [probe] })) share.hidden = true;
  share.addEventListener('click', async () => { const f = await file(); try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') save(); } });
  $('[data-save]').addEventListener('click', save);
}
