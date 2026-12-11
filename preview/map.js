// A small animated canvas: keeps itself sharp, and stops when its screen goes away.
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function animate(host, draw) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
  let last = performance.now(), w = 0, h = 0;
  const frame = now => {
    if (!cv.isConnected) return; requestAnimationFrame(frame);
    const k = Math.min(3, devicePixelRatio || 1); if (host.clientWidth !== w || host.clientHeight !== h) { w = host.clientWidth; h = host.clientHeight; cv.width = w * k; cv.height = h * k; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); draw(c, w, h, dt, now / 1000);
  }; requestAnimationFrame(frame);
}
export const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const line = (c, pts, col, wide = 2, dash = []) => { c.strokeStyle = col; c.lineWidth = wide; c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); };
export const label = (c, t, x, y, col = '#dbe7ea', px = 13, align = 'center', weight = 600) => { c.font = `${weight} ${px}px system-ui, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); };
export const box = (c, x, y, w, h, fill, stroke) => { c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, 8); else c.rect(x - w / 2, y - h / 2, w, h); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); } };
// Where a traveller is, a share u (0 to 1) of the way along a path.
export function along(pts, u) {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let d = u * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = len[i] ? Math.min(1, d / len[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= len[i]; }
}
// Little sparks when something is stopped.
export const burst = (list, x, y, col, n = 9) => { if (!still) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 30 + Math.random() * 80; list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, col }); } };
export const sparks = (c, list, dt) => { for (const s of list) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; c.globalAlpha = Math.max(0, 1 - s.age / .5); dot(c, s.x, s.y, 2.2, s.col); } c.globalAlpha = 1; for (let i = list.length; i--;) if (list[i].age > .5) list.splice(i, 1); };
