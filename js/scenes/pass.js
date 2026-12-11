import { crackSeconds, humanTime } from '../logic.js';
import { leak } from '../state.js';
import { game, sprite, rr, rand, clamp, shuffle, fracture, TAU } from '../engine.js';
import { sfx } from '../sound.js';

const WORDS = ['lantern', 'harbour', 'velvet', 'cactus', 'orbit', 'trumpet', 'walrus', 'magnet', 'puddle', 'teapot', 'gravel', 'copper', 'saddle', 'marble', 'thunder', 'anchor', 'pepper', 'shovel'];
const TRAPS = [['Arsenal', 'It is on your Instagram'], ['Bella', "Your dog's name is on your Instagram"], ['2008', 'Birth years are tried first'], ['London', 'Your city is on your profile'], ['password', 'First line of every wordlist'], ['dragon', 'In every leaked wordlist'], ['qwerty', 'In every leaked wordlist'], ['football', 'In every leaked wordlist'], ['letmein', 'In every leaked wordlist']];
const EXPOSED = ['Seen over your shoulder', 'Found in a new data leak', 'Typed on a fake login page', 'Read from a shared note', 'Caught on a screen share', 'Saved on a library PC'];
const GLYPH = 'abcdefghijklmnopqrstuvwxyz0123456789', MONO = 'ui-monospace, Menlo, Consolas, monospace';
const WAIT = .5; // pounds per hour to rent the cracking machine
const cost = s => { const p = s / 3600 * WAIT; return p < 1 ? 'under £1' : p < 1e6 ? `£${Math.round(p).toLocaleString('en-GB')}` : `£${Math.round(p / 1e6).toLocaleString('en-GB')} million`; };
// The kind of guesses a wordlist attack with rules really makes.
const guess = () => { let w = ['arsenal', 'bella', 'london', 'password', 'qwerty', 'dragon', 'football', 'chelsea', 'summer', 'monkey', 'letmein', 'gooner', 'stratford'][Math.floor(rand(0, 13))]; if (Math.random() < .5) w = w[0].toUpperCase() + w.slice(1); if (Math.random() < .35) w = w.replace(/a/g, '@').replace(/o/g, '0').replace(/e/g, '3'); return w + ['', '1', '123', '2008', '08', '!', '2008!', '99', '2025', '#1'][Math.floor(rand(0, 10))]; };

export default {
  id: 'pass', time: '08:30', name: 'Password attack', app: 'Student account', icon: 'key-round', game: true, leaks: ['reuse', 'weak', 'shared'],
  title: 'Your password is being cracked', text: 'You used Arsenal2008! for your new account. Someone is already working on it.', todo: [],
  skipLog: 'Arsenal2008! was on the first page of my list.',
  terms: [['Dictionary attack with rules', 'Cracking tools start with leaked passwords and common words, then add capitals, years and symbols automatically. That is why Arsenal2008! is weak even though it ticks every box.'], ['Work factor', "Nothing is uncrackable. The aim is to make guessing cost more time and money than the account is worth."]],
  mount(api) {
    let slabs = [], stage = 'open', t = 0, breaches = 0, hand = [], sel = -1, done = 0, wait = 0, span = 4.4, over = 0, rate = .4, tickT = 0, fin = null, clock = 0, saves = 0, lastWhy = -1; const L = { x: 0, y: 0, w: 0, h: 0, gap: 8 }, TOTAL = 12;
    const stream = Array.from({ length: 44 }, () => ({ s: guess(), hot: 0 })); let roll = 0;
    const make = (text, kind, why = '') => { const s = { text, kind, why, crack: 0, in: 1, shown: 0, jolt: 0, state: 'ok' }; build(s); return s; };
    const build = s => {
      s.fr = fracture(L.w, L.h, rand(-L.w * .28, L.w * .28), rand(-L.h * .2, L.h * .2));
      s.sp = sprite(L.w, L.h, c => { const g = c.createLinearGradient(0, 0, 0, L.h); g.addColorStop(0, 'rgba(205,232,240,.26)'); g.addColorStop(.45, 'rgba(150,190,205,.12)'); g.addColorStop(1, 'rgba(150,190,205,.2)'); c.fillStyle = g; rr(c, .75, .75, L.w - 1.5, L.h - 1.5, 7); c.fill(); c.strokeStyle = 'rgba(225,240,245,.5)'; c.lineWidth = 1; c.stroke(); letters(c, s.text, L.w / 2, L.h / 2, '#f2f7f8'); });
    };
    const letters = (c, text, x, y, col, reel) => { const cw = Math.min(25, L.h * .58, (L.w - 40) / text.length); c.font = `600 ${cw * 1.22}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...text].forEach((ch, i) => { const set = reel === undefined || i < reel * text.length; c.fillStyle = set ? col : 'rgba(160,190,200,.55)'; c.fillText(set ? ch : GLYPH[Math.floor(rand(0, 36))], x + (i - (text.length - 1) / 2) * cw, y + 1); }); };
    const yOf = i => L.y + i * (L.h + L.gap) + L.h / 2;
    const safe = () => WORDS.filter(w => !slabs.some(s => s?.text === w));
    const deal = () => { const tr = shuffle(TRAPS).filter(x => !slabs.some(s => s?.text === x[0])).slice(0, 2); hand = shuffle([...shuffle(safe()).slice(0, 2).map(x => [x, 'word', '']), ...tr.map(x => [x[0], 'personal', x[1]])]); api.bar.querySelectorAll('button').forEach((b, i) => { b.textContent = hand[i][0]; b.disabled = false; }); };
    const rest = () => api.bar.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const smash = (g, i, p = 1) => { const s = slabs[i]; if (!s) return; s.fr.cells.forEach(poly => { const cx = poly.reduce((a, q) => a + q[0], 0) / poly.length - s.fr.ix, cy = poly.reduce((a, q) => a + q[1], 0) / poly.length - s.fr.iy, d = Math.hypot(cx, cy) || 1; g.fling(s.sp, poly, { x: g.w / 2, y: yOf(i), vx: cx / d * rand(40, 210) * p, vy: cy / d * rand(20, 120) * p - rand(0, 90), vr: rand(-3.5, 3.5) }); }); sfx.shatter(); g.shake(9 * p); slabs[i] = null; api.buzz(); };
    const breach = (g, i, why) => { breaches++; smash(g, i, 1.2); g.slowmo(.25, .8); g.flash = .7; sfx.hit(); g.say(`<b>Breached.</b> ${why}.`, 'bad', 2.4); sel = -1; if (breaches >= 3) { rest(); stage = 'lost'; over = 2.6; for (let k = 0; k < 4; k++) smash(g, k, 1.8); g.slowmo(.22, 1.4); g.say('<b>Cracked.</b> Three parts gone, and the rest fell in seconds.', 'bad'); } else { slabs[i] = make(shuffle(safe())[0], 'word'); slabs[i].in = 1.6; } };
    const choose = (g, k) => {
      const [text, kind, why] = hand[k];
      if (stage === 'build') { const i = slabs.findIndex(s => !s); if (i < 0) return; slabs[i] = make(text, kind, why); sfx.place(); if (slabs.every(Boolean)) { rest(); stage = 'brace'; t = 0; g.hush(); } else deal(); return; }
      if (stage !== 'defend' || sel < 0) return;
      const i = sel, s = slabs[i]; sel = -1; done++; wait = Math.max(.35, .9 - done * .04); rest();
      if (kind !== 'word') { slabs[i] = make(text, kind, why); return breach(g, i, why); }
      const quick = s.left > s.span * .5; saves++; slabs[i] = make(text, kind); slabs[i].jolt = .4; sfx.place(); g.pop(g.w / 2 + L.w / 2 - 44, yOf(i), quick ? 'Fast' : 'Replaced', '#9fe0b4', 16); g.hush();
    };
    const expose = g => { const bad = slabs.findIndex(s => s && s.kind !== 'word'); let i = bad; if (i < 0) do i = Math.floor(rand(0, 4)); while (i === lastWhy); lastWhy = i; span = Math.max(2.3, 4.6 - done * .2); const s = slabs[i]; s.state = 'hot'; s.span = s.left = span; s.reason = bad >= 0 ? s.why : EXPOSED[done % EXPOSED.length]; sel = i; deal(); sfx.alert(); g.say(`<b>${s.text}</b> is exposed. ${s.reason}.`, 'warn'); };
    api.bar.innerHTML = '<div class="hand">' + '<button class="btn" disabled>&nbsp;</button>'.repeat(4) + '</div>';
    const g = game(api, {
      peek: g => ({ stage, done, breaches, sel, hand }),
      resize(g) { L.w = Math.min(g.w - 36, 420); L.h = clamp((g.h - 235) / 4.6, 30, 66); L.gap = 8; L.y = Math.max(g.h - 4 * (L.h + L.gap) - 18, 130); slabs.forEach(s => s && build(s)); },
      start(g) { slabs = [make('Arsenal', 'personal'), make('2008', 'personal'), make('!', 'personal'), null]; slabs.forEach(s => { if (s) s.in = 0; }); api.bar.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { if (!b.disabled && hand[i]) choose(g, i); }; }); },
      frame(g, dt) {
        const c = g.c, rows = 15; t += dt;
        // the guess stream behind everything
        const want = { open: 1, build: .15, brace: .5, defend: .8 + done * .12, brute: 3, held: 0, lost: .1 }[stage] ?? 0; rate += (want - rate) * Math.min(1, dt * 2.5); roll += dt * rate * 12; while (roll > 1) { roll--; stream.shift(); stream.push({ s: guess(), hot: 0 }); }
        c.font = `500 13px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; const lh = g.h / rows; for (let i = 2; i < rows + 1; i++) for (let k = 0; k < 3; k++) { const s = stream[(i + k * 14) % 44]; c.fillStyle = `rgba(140,175,188,${.11 + .05 * k})`; c.fillText(s.s, 14 + k * (g.w - 20) / 3, (i - roll) * lh); }
        g.hud(stage === 'defend' ? `<b>${Math.min(TOTAL, done)}</b>/${TOTAL} held` : stage === 'build' ? `${api.icon('timer')}<b>${Math.ceil(Math.max(0, clock))}</b>` : '', `<b>${breaches}</b>/3 breaches`);
        // slabs
        for (let i = 0; i < 4; i++) {
          const s = slabs[i], y = yOf(i), x = g.w / 2; if (!s) { if (['build', 'brace', 'defend'].includes(stage)) { c.strokeStyle = 'rgba(200,225,232,.28)'; c.lineWidth = 1; c.setLineDash([4, 5]); rr(c, x - L.w / 2, y - L.h / 2, L.w, L.h, 7); c.stroke(); c.setLineDash([]); } continue; }
          s.in = Math.max(0, s.in - dt * 3.4); s.jolt = Math.max(0, s.jolt - g.real * 3); s.shown = Math.min(1, s.shown + dt * 2.6);
          const hot = s.state === 'hot'; if (hot && stage === 'defend') { s.left -= dt; s.crack = clamp(1 - s.left / s.span, 0, 1) ** .65; s.jolt = Math.max(s.jolt, s.crack * .5); tickT -= dt; if (tickT < 0) { sfx.crackle(s.crack); tickT = .34 - s.crack * .24; } if (s.left <= 0) { done++; wait = .9; breach(g, i, `${s.reason}, and you left it in`); continue; } }
          c.save(); c.globalAlpha = clamp(1 - s.in, 0, 1); c.translate(x + (s.jolt && !g.still ? rand(-2.2, 2.2) * s.jolt : 0), y - s.in * 12);
          if (hot) { const a = .16 + s.crack * .3; c.fillStyle = `rgba(${200 + s.crack * 20},${150 - s.crack * 90},50,${a})`; rr(c, -L.w / 2, -L.h / 2, L.w, L.h, 7); c.fill(); }
          if (s.scan !== undefined || s.in > 0) { c.fillStyle = 'rgba(160,200,212,.14)'; rr(c, -L.w / 2, -L.h / 2, L.w, L.h, 7); c.fill(); c.strokeStyle = 'rgba(225,240,245,.5)'; c.lineWidth = 1; c.stroke(); letters(c, s.text, 0, 0, s.scan !== undefined ? '#ff9d8a' : '#f2f7f8', s.scan ?? 1 - s.in); } else c.drawImage(s.sp.img, -L.w / 2, -L.h / 2, L.w, L.h);
          if (s.crack > 0) s.fr.draw(c, s.crack);
          if (hot) { c.strokeStyle = s.crack > .6 ? '#ff7a61' : '#f2b632'; c.lineWidth = 2; rr(c, -L.w / 2, -L.h / 2, L.w, L.h, 7); c.stroke(); c.fillStyle = c.strokeStyle; c.fillRect(-L.w / 2 + 6, L.h / 2 - 6, (L.w - 12) * (s.left / s.span), 3); }
          c.restore();
        }
        const head = (a, b, col = '#f2f7f8') => { const y = L.y - 46; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `700 ${Math.min(36, g.w * .092)}px "Bricolage", system-ui, sans-serif`; c.fillStyle = col; c.fillText(a, g.w / 2, y); let px = 15; do c.font = `500 ${px}px system-ui, sans-serif`; while (c.measureText(b).width > g.w - 28 && --px > 11); c.fillStyle = '#b4c8ce'; c.fillText(b, g.w / 2, y + 24); };

        if (stage === 'open') {
          head('Arsenal2008!', t < 1 ? 'Your password, stored as a hash' : 'Trying leaked passwords and common words');
          const p = (t - 1) / 1.9; if (p > 0) { let left = p * 12; for (const s of slabs) if (s) { s.scan = clamp(left / s.text.length, 0, 1); left -= s.text.length; if (s.scan >= 1) s.crack = Math.min(1, s.crack + dt * 1.6); } tickT -= dt; if (tickT < 0) { sfx.tick(); tickT = .05; } }
          if (t > 3.5) { slabs.forEach((s, i) => { if (s) { delete s.scan; smash(g, i, 1.5); } }); sfx.hit(); g.slowmo(.2, 1.5); g.flash = .8; g.say('<b>Cracked in under a second.</b> It was already in a leak.', 'bad'); slabs = [null, null, null, null]; stage = 'fall'; t = 0; }
        } else if (stage === 'fall') { if (t > 1.3) { stage = 'build'; clock = 16; deal(); g.say('<b>Build a new one.</b> Pick four parts. Avoid anything guessable.'); } }
        else if (stage === 'build') { clock -= dt; head(`${slabs.filter(Boolean).length} of 4 parts`, 'The attack restarts when the clock runs out'); if (clock <= 0) { rest(); const spare = shuffle(TRAPS).filter(x => !slabs.some(q => q?.text === x[0])); slabs = slabs.map(s => { if (s) return s; const x = spare.pop(); return make(x[0], 'personal', x[1]); }); stage = 'brace'; t = 0; } }
        else if (stage === 'brace') { head('Attack restarting', 'Swap out any part that gets exposed'); if (t > 2) { stage = 'defend'; wait = 0; } }
        else if (stage === 'defend') { if (sel < 0) { wait -= dt; if (wait <= 0) { if (done >= TOTAL) { rest(); g.hush(); const secs = crackSeconds(slabs.map(s => ({ text: s.text, kind: s.kind }))); fin = { secs, holds: secs > 31557600 }; stage = 'brute'; t = 0; sfx.alert(); } else expose(g); } } if (stage === 'defend') head(sel >= 0 ? `${slabs[sel]?.left.toFixed(1) ?? ''}s` : 'Holding', sel >= 0 ? 'Replace it before it breaks' : `${['Wordlist', 'Wordlist with rules', 'Combined words'][Math.min(2, Math.floor(done / 4))]} attack running`, sel >= 0 && slabs[sel]?.crack > .6 ? '#ff9d8a' : '#f2f7f8'); }
        else if (stage === 'brute') {
          const u = clamp(t / 5.5, 0, 1), now = 10 ** (Math.log10(Math.max(2, fin.secs)) * u); head(humanTime(now), `Brute force. Machine time so far: ${cost(now)}`); g.shake(1 + u * 3.5); slabs.forEach(s => { if (s) { s.crack = u * (fin.holds ? .55 : 1); s.jolt = .25 + u * .5; } }); tickT -= dt; if (tickT < 0) { sfx.crackle(u); tickT = .2 - u * .12; }
          if (u >= 1) { over = 3; t = 0; g.slowmo(.4, .5); if (fin.holds) { stage = 'held'; sfx.down(); g.say(`<b>Attack abandoned.</b> Cracking it would cost about ${cost(fin.secs)}.`, 'ok'); } else { stage = 'lost'; for (let k = 0; k < 4; k++) smash(g, k, 1.8); sfx.hit(); g.flash = 1; g.say(`<b>Cracked</b> in ${humanTime(fin.secs)}.`, 'bad'); } }
        }
        else if (stage === 'held') { slabs.forEach(s => { if (s) s.crack = Math.max(0, s.crack - dt * .8); }); head(humanTime(fin.secs), 'on average, at a million guesses a second'); }
        if ((stage === 'held' || stage === 'lost') && (over -= g.real) < 0) {
          g.stop(); const won = stage === 'held'; if (!won) leak('weak');
          api.done({ score: won ? 100 - breaches * 15 : Math.round(saves / TOTAL * 45), head: won ? (breaches ? 'It held, just about' : 'They gave up') : 'They got your password', tally: won ? `${humanTime(fin.secs)} to crack, ${saves} of ${TOTAL} parts swapped in time` : `${saves} of ${TOTAL} parts swapped in time`,
            points: [[won, won ? 'Four random words, with nothing personal. Each extra word multiplies the work by 7,776.' : 'Names, teams, years and common words are tried first. Use random words that mean nothing about you.']], log: won ? `Arsenal2008! fell instantly. The new one would cost me ${cost(fin.secs)}. Not worth it.` : 'Cracked their password before their first lecture.' });
        }
      },
    });
  },
};
