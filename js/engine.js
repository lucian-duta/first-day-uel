// The shared bits of every minigame: canvas, loop, particles, shake, slow motion, cutting and shattering.
import { sfx } from './sound.js';
export const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const C = { ink: '#10242b', paper: '#f7f9f8', main: '#00616b', sun: '#f2b632', coral: '#e8704a', blue: '#2e9cc4', green: '#58a868', bad: '#b93222', ok: '#1b7448' };
export const HEAD = '"Bricolage", system-ui, sans-serif';

export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function wrap(c, text, max) { const out = []; let l = ''; for (const w of text.split(' ')) { const t = l ? l + ' ' + w : w; if (l && c.measureText(t).width > max) { out.push(l); l = w; } else l = t; } out.push(l); return out; }
// Draw once to an off-screen canvas, so pieces of it can fly about later.
export function sprite(w, h, paint) { const k = Math.min(3, window.devicePixelRatio || 1), s = document.createElement('canvas'); s.width = w * k; s.height = h * k; const c = s.getContext('2d'); c.scale(k, k); paint(c); return { img: s, w, h }; }
export const box = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
// Cut a convex shape along a line through (px,py) pointing (dx,dy).
export function cut(poly, px, py, dx, dy) {
  const side = ([x, y]) => dx * (y - py) - dy * (x - px), A = [], B = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = side(p), b = side(q); (a >= 0 ? A : B).push(p); if (a * b < 0) { const t = a / (a - b), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; A.push(m); B.push(m); } });
  return [A, B].filter(p => p.length > 2);
}
// Does the segment a-b pass through a w by h box centred on 0,0?
export function crosses(ax, ay, bx, by, w, h) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
  for (const [p, q] of [[-dx, ax + w / 2], [dx, w / 2 - ax], [-dy, ay + h / 2], [dy, h / 2 - ay]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; } }
  return true;
}
export const centre = p => p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);

export function game(api, scene) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  api.view.className = 'view play'; api.view.removeAttribute('tabindex');
  api.view.innerHTML = '<canvas></canvas><div class="ghud"><span class="gl"></span><span class="gr"></span></div><div class="gmsg" aria-live="polite"></div><div class="gcta"></div>';
  const cv = api.view.querySelector('canvas'), c = cv.getContext('2d'), msg = api.view.querySelector('.gmsg');
  const g = { c, w: 0, h: 0, t: 0, slow: 1, bits: [], pieces: [], pops: [], flash: 0, still, hud: (l, r) => { const [a, b] = api.view.querySelectorAll('.ghud span'); if (a.innerHTML !== l) a.innerHTML = l; if (b.innerHTML !== r) b.innerHTML = r; }, cta: api.view.querySelector('.gcta') };
  let shake = 0, slowFor = 0, raf = 0, last = 0, dead = false, msgFor = 0;
  const size = () => { const r = api.view.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1); g.w = r.width; g.h = r.height; cv.width = r.width * k; cv.height = r.height * k; c.setTransform(k, 0, 0, k, 0, 0); scene.resize?.(g); };
  g.shake = n => { if (!still) shake = Math.max(shake, n); };
  g.slowmo = (k, s) => { g.slow = k; slowFor = s; };
  g.say = (html, kind = '', secs = 0) => { msg.className = 'gmsg on ' + kind; msg.innerHTML = html; msgFor = secs; };
  g.hush = () => { msg.className = 'gmsg'; };
  g.burst = (x, y, cols, n = 14, v = 260) => { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(.25, 1) * v; g.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: rand(2, 6), col: cols[i % cols.length], life: rand(.35, .9), age: 0 }); } };
  g.pop = (x, y, text, col = C.ink, px = 24) => g.pops.push({ x: clamp(x, 60, g.w - 60), y: Math.max(y, 90), text, col, px, age: 0 });
  // Throw a cut piece of a sprite. poly is in the sprite's own coordinates.
  g.fling = (sp, poly, o) => { const [cx, cy] = centre(poly), cs = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0); g.pieces.push({ sp, poly: poly.map(([x, y]) => [x - cx, y - cy]), ox: cx, oy: cy, x: o.x + cx * cs - cy * sn, y: o.y + cx * sn + cy * cs, vx: o.vx, vy: o.vy, rot: o.rot || 0, vr: o.vr || 0, age: 0 }); };
  g.shatter = (sp, x, y, ix = 0, iy = 0, power = 1) => {
    const b = box(sp.w, sp.h), rim = []; b.forEach((p, i) => { const q = b[(i + 1) % 4]; rim.push(p); const n = i % 2 ? 1 : 3; for (let k = 1; k <= n; k++) { const t = (k + rand(-.25, .25)) / (n + 1); rim.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
    rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length], m = [(p[0] + q[0]) / 2 - ix, (p[1] + q[1]) / 2 - iy], l = Math.hypot(...m) || 1; g.fling(sp, [[ix, iy], p, q], { x, y, vx: m[0] / l * rand(90, 260) * power, vy: m[1] / l * rand(60, 180) * power - rand(60, 220), vr: rand(-7, 7) }); });
    sfx.shatter(); g.shake(10);
  };
  const frame = now => {
    if (dead) return; raf = requestAnimationFrame(frame);
    const real = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (slowFor > 0 && (slowFor -= real) <= 0) g.slow = 1;
    if (msgFor > 0 && (msgFor -= real) <= 0) g.hush();
    const dt = real * g.slow; g.t += dt; g.real = real; shake = Math.max(0, shake - real * 38); g.flash = Math.max(0, g.flash - real * 2.4);
    c.save(); c.clearRect(0, 0, g.w, g.h); if (shake) c.translate(rand(-shake, shake) * .6, rand(-shake, shake) * .6);
    scene.frame(g, dt);
    for (const p of g.pieces) { p.age += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); p.poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); c.drawImage(p.sp.img, -p.ox - p.sp.w / 2, -p.oy - p.sp.h / 2, p.sp.w, p.sp.h); c.restore(); }
    for (const b of g.bits) { b.age += dt; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = clamp(1 - b.age / b.life, 0, 1); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const p of g.pops) { p.age += real; c.globalAlpha = clamp(1.7 - p.age * 2, 0, 1); c.font = `700 ${p.px}px ${HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = p.col; c.fillText(p.text, p.x, p.y - p.age * 30); } c.globalAlpha = 1;
    g.pieces = g.pieces.filter(p => p.y < g.h + 160 && p.age < 5); g.bits = g.bits.filter(b => b.age < b.life); g.pops = g.pops.filter(p => p.age < .9);
    c.restore(); if (g.flash > 0) { c.fillStyle = `rgba(185,50,34,${g.flash * .4})`; c.fillRect(0, 0, g.w, g.h); }
  };
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } scene.down?.(g, ...at(e)); };
  cv.onpointermove = e => { const l = e.getCoalescedEvents?.(); (l?.length ? l : [e]).forEach(x => scene.move?.(g, ...at(x))); };
  cv.onpointerup = cv.onpointercancel = e => scene.up?.(g, ...at(e));
  if (location.hash.includes('test')) window.__peek = () => scene.peek?.(g); // lets the automated tests see the board
  const wake = () => { last = performance.now(); };
  window.addEventListener('resize', size); document.addEventListener('visibilitychange', wake);
  api.clean(() => { dead = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('visibilitychange', wake); });
  g.stop = () => { dead = true; cancelAnimationFrame(raf); };
  const go = () => { if (dead) return; size(); scene.start(g); last = performance.now(); raf = requestAnimationFrame(frame); };
  Promise.race([document.fonts?.load?.(`700 16px ${HEAD}`) ?? Promise.resolve(), new Promise(r => setTimeout(r, 600))]).then(go, go);
  return g;
}

// Real glass breaks in rays from the impact, joined by rough rings. Returns the pieces, and a way to draw the cracks spreading.
export function fracture(w, h, ix, iy) {
  const edge = a => { const x = Math.cos(a), y = Math.sin(a), tx = x > 0 ? (w / 2 - ix) / x : x < 0 ? (-w / 2 - ix) / x : 1e9, ty = y > 0 ? (h / 2 - iy) / y : y < 0 ? (-h / 2 - iy) / y : 1e9, k = Math.min(tx, ty); return [ix + x * k, iy + y * k]; };
  const ends = box(w, h).map(p => [Math.atan2(p[1] - iy, p[0] - ix), p]); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ends.push([0, [s * w / 2 * rand(.12, .9), i % 2 ? h / 2 : -h / 2]]); for (let i = 0; i < 5; i++) { const a = rand(0, TAU); ends.push([a, edge(a)]); }
  const rim = ends.map(([, p]) => p).sort((a, b) => Math.atan2(a[1] - iy, a[0] - ix) - Math.atan2(b[1] - iy, b[0] - ix)), F = [.16, .38, .68, 1];
  const N = rim.map(p => F.map(f => { if (f === 1) return p; const k = f * rand(.82, 1.18); return [ix + (p[0] - ix) * k + rand(-3, 3), iy + (p[1] - iy) * k + rand(-2, 2)]; })), cells = [], links = [];
  N.forEach((n, i) => { const m = N[(i + 1) % N.length]; cells.push([[ix, iy], n[0], m[0]]); for (let r = 1; r < 4; r++) cells.push([n[r - 1], n[r], m[r], m[r - 1]]); for (let r = 0; r < 3; r++) if (Math.random() < .62) links.push([n[r], m[r], F[r]]); });
  return { ix, iy, cells, draw(c, p) {
    c.lineJoin = 'round'; for (const [col, lw, off] of [['rgba(5,12,16,.55)', 2, 1], ['rgba(240,250,252,.9)', .9, 0]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
      for (const n of N) { c.moveTo(ix + off, iy + off); let prev = [ix, iy], f0 = 0; for (let r = 0; r < 4; r++) { if (p <= f0) break; const k = Math.min(1, (p - f0) / (F[r] - f0)); c.lineTo(prev[0] + (n[r][0] - prev[0]) * k + off, prev[1] + (n[r][1] - prev[1]) * k + off); prev = n[r]; f0 = F[r]; } }
      for (const [a, b, f] of links) if (p > f) { const k = Math.min(1, (p - f) * 6); c.moveTo(a[0] + off, a[1] + off); c.lineTo(a[0] + (b[0] - a[0]) * k + off, a[1] + (b[1] - a[1]) * k + off); } c.stroke(); }
  } };
}
