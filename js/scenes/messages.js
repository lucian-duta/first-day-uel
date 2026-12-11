import { leak } from '../state.js';
import { game, sprite, rr, wrap, cut, crosses, box, rand, clamp, shuffle, C, HEAD, TAU } from '../engine.js';
import { sfx } from '../sound.js';
const M = [
  ['uel-mailbox.example', 'Mailbox full! Sign in now', 1, 'The address is uel-mailbox.example, not uel.ac.uk.'],
  ['uel.ac.uk.verify.example', 'Confirm your login', 1, 'Read it from the right: this belongs to verify.example.'],
  ['ue1.ac.uk', 'Password expires today', 1, "That's ue1 with a number one, not uel."],
  ['ParcelDock', 'Pay £1.45 to get your parcel', 1, 'The tiny fee is bait. They want your card details.'],
  ['Priya', 'Send me the 6-digit code you just got', 1, 'That code is for your account. Nobody else ever needs it.'],
  ['The Dean', 'Urgent! Buy £50 gift cards for me', 1, 'Gift cards and a rush: a classic impersonation scam.'],
  ['IT Desk', "What's your password?", 1, 'Real IT never asks for your password.'],
  ['Unknown', 'Open invoice.pdf.exe', 1, 'It ends in .exe, so it is a program and not a PDF.'],
  ['Parking', 'Scan this sticker to pay', 1, 'A QR sticker over a sign can send you anywhere.'],
  ['Prize Team', 'You won a phone! Claim in 10 min', 1, "You can't win something you never entered."],
  ['library@uel.ac.uk', 'Your book is at the desk', 0, 'Right address, no link, nothing to hand over.'],
  ['timetables@uel.ac.uk', 'Lab moved to KD.2.14', 0, 'Right address, and it asks for nothing.'],
  ['Sam', 'Lecture starts at 2, you coming?', 0, 'Just a friend.'],
  ['Dock Dental', 'Check-up tomorrow, 15:40', 0, 'A reminder with no link and no request.'],
  ['Login code', '482 913. Never share this', 0, 'A code you asked for, telling you not to share it.'],
  ['it@uel.ac.uk', "We'll never ask for your password", 0, 'Right address, and good advice.'],
  ['Mum', 'Home for dinner?', 0, 'It was only Mum.'],
  ['sport@uel.ac.uk', 'Gym class booked for 6pm', 0, 'Right address, confirming something you booked.'],
];
const card = (m, w = 172, h = 92) => sprite(w, h, c => {
  c.fillStyle = '#eef3f4'; rr(c, 0, 0, w, h, 14); c.fill();
  let px = 15; do c.font = `700 ${px}px ${HEAD}`; while (c.measureText(m[0]).width > w - 24 && --px > 10);
  c.fillStyle = C.main; c.textBaseline = 'top'; c.fillText(m[0], 12, 12); c.fillStyle = C.ink; c.font = `600 15px system-ui, sans-serif`; wrap(c, m[1], w - 24).slice(0, 2).forEach((l, i) => c.fillText(l, 12, 36 + i * 20));
});
export default {
  id: 'messages', time: '13:00', name: 'Inbox flood', app: 'Messages', icon: 'message-square', game: true, leaks: ['phish'],
  title: 'Your inbox is being flooded', text: 'Cut the scams before they land. Let the real messages through.', todo: [],
  skipLog: 'Sent them a pile of fake messages. No reply yet.',
  terms: [['Read the address from the right', 'uel.ac.uk.verify.example belongs to verify.example. Scammers put the name you trust at the front.'], ['Social engineering', 'Rushing you, scaring you, or pretending to be someone you know. It works by text (smishing) and QR code (quishing) too.']],
  mount(api) {
    const cards = [], trail = [], wrong = []; let deck, lives = 3, right = 0, points = 0, combo = 0, best = 0, wait = 0, stage = 'teach', px, py, boss = null, over = 0, mood = 'sly', moodFor = 0, total = M.length + 1, deckN = 0, hand = 0;
    const feel = (m, s = 1.2) => { mood = m; moodFor = s; };
    const hud = g => g.hud(`<b>${points}</b>${combo > 1 ? ` <em>x${Math.min(combo, 5)}</em>` : ''}`, `<b>${3 - lives}</b>/3 mistakes`);
    const miss = (g, m, head) => { combo = 0; lives--; wrong.push(m); g.flash = 1; g.shake(12); g.slowmo(.3, 1.5); sfx.bad(); api.buzz(); feel('happy', 1.8); g.say(`<b>${head}</b> ${m[3]}`, 'bad', 3.2); if (lives <= 0) end(g, false); };
    const end = (g, won) => { if (stage === 'end') return; stage = 'end'; over = won ? 1.7 : 1.3; if (won) { sfx.win(); feel('hurt', 9); g.say('<b>Inbox clear.</b>', 'ok'); } else { feel('happy', 9); g.say('<b>Too many mistakes.</b>', 'bad'); } };
    const toss = (g, m, hard) => { const sp = card(m), G = g.h * (.4 + hard * .22), H = g.h * rand(.64, .78), left = cards.some(k => k.x > g.w / 2) || (!cards.length && Math.random() < .5), x = left ? rand(sp.w / 2 + 8, Math.max(sp.w / 2 + 9, g.w * .42)) : rand(Math.min(g.w - sp.w / 2 - 9, g.w * .58), g.w - sp.w / 2 - 8); cards.push({ m, sp, x, y: g.h + 50, vy: -Math.sqrt(2 * G * H), vx: rand(-9, 9), G, rot: rand(-.13, .13), vr: rand(-.07, .07) }); };
    const halve = (g, k, lx, ly, dx, dy) => { const l = Math.hypot(dx, dy) || 1, cs = Math.cos(k.rot), sn = Math.sin(k.rot); cut(box(k.sp.w, k.sp.h), clamp(lx, -k.sp.w * .3, k.sp.w * .3), clamp(ly, -k.sp.h * .25, k.sp.h * .25), dx, dy).forEach((p, i) => { const s = i ? -1 : 1, nx = -dy / l * s, ny = dx / l * s; g.fling(k.sp, p, { x: k.x, y: k.y, rot: k.rot, vx: (nx * cs - ny * sn) * 170 + k.vx, vy: (nx * sn + ny * cs) * 170 - 130, vr: s * rand(1.5, 4) }); }); };
    const hit = (g, k, lx, ly, dx, dy) => {
      halve(g, k, lx, ly, dx, dy); cards.splice(cards.indexOf(k), 1);
      if (k.m[2]) { combo++; best = Math.max(best, combo); right++; const n = 10 * Math.min(combo, 5); points += n; sfx.slice(Math.min(combo, 8)); g.burst(k.x, k.y, ['#eef3f4', '#b9cdd3'], 12, 260); g.shake(3); g.pop(k.x, k.y, combo > 2 ? `+${n} (x${Math.min(combo, 5)})` : `+${n}`, '#f2b632', 20); if (combo > 2) feel('angry'); if (k.teach) teach2(g); }
      else { miss(g, k.m, 'That was real.'); if (k.teach) begin(g); }
    };
    const teach2 = g => { wait = .8; stage = 'teach2'; g.hush(); };
    const begin = g => { stage = 'play'; wait = 1; g.say('<b>Attack starting.</b>', '', 1.4); };
    const slash = (g, x, y) => {
      if (px === undefined) { px = x; py = y; return; } const dx = x - px, dy = y - py; if (Math.hypot(dx, dy) < 3) return;
      trail.push({ x0: px, y0: py, x, y, age: 0 });
      if (stage !== 'end') for (const k of [...cards]) { if (stage === 'end') break; const cs = Math.cos(-k.rot), sn = Math.sin(-k.rot), L = (a, b) => [(a - k.x) * cs - (b - k.y) * sn, (a - k.x) * sn + (b - k.y) * cs], [ax, ay] = L(px, py), [bx, by] = L(x, y); if (crosses(ax, ay, bx, by, k.sp.w - 14, k.sp.h - 14)) hit(g, k, (ax + bx) / 2, (ay + by) / 2, bx - ax, by - ay); }
      if (boss && !boss.cool && crosses(px - boss.x, py - boss.y, x - boss.x, y - boss.y, boss.sp.w, boss.sp.h)) { boss.hp--; boss.cool = .13; boss.kick = 1; boss.cuts.push([clamp(px - boss.x, -95, 95), clamp(py - boss.y, -50, 50), dx, dy]); points += 10; sfx.slice(10 - boss.hp); g.shake(8); g.burst(x, y, ['#eef3f4', '#b9cdd3'], 8, 260); g.pop(x, y, boss.hp ? `${boss.hp}` : 'Closed', '#f2b632', 24); if (!boss.hp) { g.shatter(boss.sp, boss.x, boss.y, 0, 0, 2); sfx.boom(); g.shake(24); right++; points += 100; boss = null; g.slowmo(.35, .7); end(g, true); } }
      px = x; py = y;
    };
    game(api, {
      peek: g => ({ stage, lives, points, boss: boss && { x: boss.x, y: boss.y, hp: boss.hp }, cards: cards.map(k => ({ x: k.x, y: k.y, vy: k.vy, scam: k.m[2], hold: !!k.hold })) }),
      start(g) { deck = shuffle(M.slice(2)); deck = [M[0], M[12], ...deck.filter(m => m !== M[12]).slice(0, 14), M[1]]; total = deck.length + 1; deckN = 2; const sp = card(deck[0]); cards.push({ m: deck[0], sp, x: g.w / 2, y: g.h + 50, hold: true, teach: true, rot: -.05, vx: 0, vy: 0, vr: 0 }); g.say('<b>A scam!</b> Swipe across it.'); hud(g); },
      down(g, x, y) { px = x; py = y; const k = cards.find(k => Math.abs(x - k.x) < k.sp.w / 2 && Math.abs(y - k.y) < k.sp.h / 2); this.tap = k ? { k, x, y } : null; },
      move(g, x, y) { if (px !== undefined) slash(g, x, y); },
      up(g, x, y) { const t = this.tap; this.tap = null; if (t && cards.includes(t.k) && Math.hypot(x - t.x, y - t.y) < 6 && stage !== 'end') hit(g, t.k, 0, 0, 60, -25); px = undefined; },
      frame(g, dt) {
        const c = g.c, hard = clamp(deckN / total, 0, 1); hud(g);
        if ((moodFor -= g.real) < 0) mood = boss ? 'angry' : 'sly';
        if (stage === 'teach2' && (wait -= dt) < 0 && !cards.length) { const sp = card(deck[1]); cards.push({ m: deck[1], sp, x: g.w / 2, y: g.h + 50, G: g.h * .34, vy: -Math.sqrt(2 * g.h * .34 * g.h * .66), vx: 0, rot: .04, vr: 0, teach: true }); g.say('<b>This one is real.</b> Leave it alone.'); }
        if (stage === 'play') { wait -= dt; const most = hard > .62 ? 3 : hard > .2 ? 2 : 1; if (deckN < deck.length && wait < 0 && cards.length < most) { toss(g, deck[deckN++], hard); wait = 1.5 - hard * .75; } if (deckN === deck.length && !cards.length && !boss) { const sp = sprite(220, 130, k => { k.fillStyle = '#eef3f4'; rr(k, 0, 0, 220, 130, 14); k.fill(); k.fillStyle = C.bad; rr(k, 0, 0, 220, 34, 14); k.fill(); k.fillRect(0, 20, 220, 14); k.fillStyle = '#fff'; k.textAlign = 'center'; k.font = `700 15px ${HEAD}`; k.fillText('Security alert', 110, 22); k.fillStyle = C.ink; k.font = `700 17px ${HEAD}`; k.fillText('Account suspended', 110, 60); k.font = '500 14px system-ui, sans-serif'; k.fillText('Verify in 9 seconds', 110, 80); k.fillStyle = C.main; rr(k, 45, 92, 130, 27, 8); k.fill(); k.fillStyle = '#fff'; k.font = '600 14px system-ui, sans-serif'; k.fillText('Verify now', 110, 110); }); boss = { sp, x: g.w / 2, y: -90, hp: 9, t: 9, cuts: [], cool: 0, kick: 0 }; g.say('<b>Pop-up attack.</b> Keep cutting until it breaks.', 'bad', 2.5); g.shake(14); sfx.boom(); } }
        for (const k of [...cards]) {
          if (k.hold) { k.y += (g.h * .45 - k.y) * Math.min(1, dt * 5); k.rot = Math.sin(g.t * 2) * .05; } else { k.vy += k.G * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt; }
          c.save(); c.translate(k.x, k.y); c.rotate(k.rot); c.shadowColor = 'rgba(16,36,43,.28)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.drawImage(k.sp.img, -k.sp.w / 2, -k.sp.h / 2, k.sp.w, k.sp.h); c.restore();
          if (stage !== 'end' && !k.hold && k.vy > 0 && k.y > g.h + 60) { cards.splice(cards.indexOf(k), 1); if (k.m[2]) miss(g, k.m, 'A scam got through.'); else { right++; points += 10; sfx.good(); g.pop(k.x, g.h - 70, 'Delivered', '#9fe0b4', 16); } if (k.teach) begin(g); }
        }
        if (stage === 'teach' && cards[0]?.hold && g.t > .7) { hand = (hand + g.real * .75) % 1.35; const u = Math.min(1, hand), x = g.w / 2 - 105 + u * 210, y = g.h * .45 + 44 - u * 88; if (hand < 1) { c.strokeStyle = 'rgba(242,182,50,.85)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(g.w / 2 - 105, g.h * .45 + 44); c.lineTo(x, y); c.stroke(); c.fillStyle = '#fff'; c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 15, 0, TAU); c.fill(); c.stroke(); } }
        if (boss) { const b = boss; b.t -= dt; b.cool = Math.max(0, b.cool - g.real); b.kick *= .86; b.x = g.w / 2 + Math.sin(g.t * 2.4) * Math.max(8, g.w / 2 - 125); b.y += (g.h * .42 + Math.sin(g.t * 3.1) * 40 - b.y) * Math.min(1, dt * 4); c.save(); c.translate(b.x, b.y); c.scale(1 + b.kick * .12, 1 - b.kick * .1); c.rotate(Math.sin(g.t * 5) * .05); c.drawImage(b.sp.img, -110, -65, 220, 130); c.strokeStyle = C.ink; c.lineWidth = 6; c.lineCap = 'round'; for (const [x, y, dx, dy] of b.cuts) { const l = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(x * .8 - dx / l * 52, y * .7 - dy / l * 40); c.lineTo(x * .8 + dx / l * 52, y * .7 + dy / l * 40); c.stroke(); } c.restore(); c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, g.w / 2 - 90, g.h - 26, 180, 10, 5); c.fill(); c.fillStyle = C.bad; rr(c, g.w / 2 - 90, g.h - 26, Math.max(10, 180 * b.t / 9), 10, 5); c.fill(); if (b.t <= 0 && stage !== 'end') { boss = null; lives = Math.max(0, lives - 1); wrong.push(['Security alert pop-up', '', 1, 'Countdowns are there to stop you thinking. Close it and check the account yourself.']); g.flash = 1; sfx.bad(); end(g, lives > 0); } }
        for (const s of trail) { s.age += g.real; const a = 1 - s.age / .22; if (a <= 0) continue; c.lineCap = 'round'; c.strokeStyle = `rgba(160,215,230,${a * .4})`; c.lineWidth = 10 * a; c.beginPath(); c.moveTo(s.x0, s.y0); c.lineTo(s.x, s.y); c.stroke(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2.5 * a; c.stroke(); } while (trail.length && trail[0].age > .22) trail.shift();
        if (stage === 'end' && (over -= g.real) < 0) { g.stop(); if (lives <= 0) leak('phish'); const uniq = [...new Map(wrong.map(m => [m[0], m])).values()]; api.done({ score: right / total * 100 - (lives <= 0 ? 10 : 0), points: uniq.slice(0, 2).map(m => [false, `<b>${m[0]}</b>: ${m[3]}`]), tally: `${points} points, best combo ${best}`, head: lives <= 0 ? 'They got through' : wrong.length ? 'Mostly clear' : 'Nothing got through', log: lives <= 0 ? 'Flooded their inbox. One message got me a UEL login.' : 'Sent a flood of fake messages. Not one login to show for it.' }); }
      },
    });
  },
};
