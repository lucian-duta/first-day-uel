// Incident 3: find the infected device, then write firewall rules and test them.
import { icon, card, desk, decide, debrief, s, good, bad } from './shell.js';
import { DEVICES, RULES, QUESTIONS, allOpen, wrongRules } from './content.js';
import { animate, along, box, burst, dot, label, line, sparks, still } from './map.js';
let d, next, misses, firstWrong;
export default function start(done) {
  next = done;
  card({ time: '13:00', hour: 13, app: 'Incident 3: campus network', ic: 'wifi', title: 'Something on our network is infected',
    body: '<p>An alert says one device on campus is behaving strangely. If it is malware, it will try to reach student records next.</p><p style="margin-top:8px"><b>Find the device and cut it off.</b> Then make sure it can\'t spread next time.</p>', button: 'Open the network monitor', then: begin });
}
function begin() { d = desk('13:00'); misses = 0; investigate(); }
const graph = bars => `<svg class="act" viewBox="0 0 72 26" aria-hidden="true">${bars.map((b, i) => `<rect style="animation-delay:${i * 35}ms" x="${i * 6}" y="${26 - b * 2.1}" width="4.4" height="${b * 2.1}" rx="1"/>`).join('')}</svg>`;

/* ---------- 1: watch the traffic, find the odd one out ---------- */
// Positions on the map, in the same order as DEVICES.
const AT = [[.17, .56], [.83, .56], [.5, .87], [.17, .87], [.83, .87]], NET = [.17, .1], UNKNOWN = [.5, .1], SERVERS = [.83, .1], SWITCH = [.5, .38], LAB = DEVICES.findIndex(x => x.infected);
function investigate() {
  let sel = -1, cut = -1, cutFor = 0; const cleared = new Set(), packets = [], bits = [], due = {}, hits = {};
  d.show('Task 1 of 2', 20, 'Which device is infected?', "Watch the traffic. One device isn't behaving like the others. Tap it to see why.", `<div class="netmap">${DEVICES.map((x, i) => `<button class="node" data-i="${i}" aria-pressed="false" style="left:${AT[i][0] * 100}%;top:${AT[i][1] * 100}%">${icon(x.icon)}${x.short}</button>`).join('')}</div><div class="panel2"></div>`);
  const map = d.view.querySelector('.netmap'), panel = d.view.querySelector('.panel2'), nodes = [...map.querySelectorAll('.node')];
  const send = (from, to, who) => packets.push({ from, to, who, u: 0, v: .75 + Math.random() * .2 });
  const every = (key, secs, dt, f) => { due[key] = (due[key] ?? Math.random() * secs) - dt; if (due[key] <= 0) { due[key] += secs; f(); } };
  let scan = [];
  animate(map, (c, w, h, dt, t) => {
    const P = ([x, y]) => [x * w, y * h], hub = P(SWITCH); cutFor = Math.max(0, cutFor - dt); if (!cutFor && cut >= 0 && cut !== LAB) cut = -1;
    for (const e of [NET, SERVERS]) line(c, [P(e), hub], '#35525e'); line(c, [P(UNKNOWN), hub], '#8a4a3d', 2, [4, 5]); AT.forEach((e, i) => line(c, [P(e), hub], i === cut ? '#ff7a61' : i === sel ? '#f2b632' : '#35525e', 2, i === cut ? [4, 6] : []));
    if (!still) {
      every('lib', 1.2, dt, () => send(AT[0], SERVERS, 0)); every('video', .2, dt, () => send(SERVERS, AT[1], 1)); every('print', .42, dt, () => send(Math.random() < .5 ? AT[0] : SERVERS, AT[3], 3)); every('update', .26, dt, () => { if (t % 7 < 4.5) send(NET, AT[4], 4); });
      // The infected one: a steady call home, and quick bursts that try every other device in turn.
      every('home', .9, dt, () => send(AT[LAB], UNKNOWN, LAB)); every('scan', 2.2, dt, () => { scan = [0, 3, 1, 4].map((i, n) => ({ i, wait: n * .09 })); });
      scan = scan.filter(s => (s.wait -= dt) > 0 || (send(AT[LAB], AT[s.i], LAB), false));
    }
    for (const p of packets) {
      p.u += p.v * dt; const path = [P(p.from), hub, P(p.to)], [x, y] = along(path, Math.min(1, p.u)), mine = p.who === sel;
      if (cut >= 0 && (p.from === AT[cut] || p.to === AT[cut]) && (p.from === AT[cut] ? p.u > .2 : p.u > .72)) { p.u = 2; burst(bits, x, y, '#ff7a61', 6); continue; }
      if (p.who === LAB) { if (p.u >= 1 && p.to !== UNKNOWN) hits[AT.indexOf(p.to)] = .5; dot(c, x, y, 9, 'rgba(255,122,97,.28)'); dot(c, x, y, 5, '#ff7a61'); continue; } // odd traffic stands out
      dot(c, x, y, mine ? 4.5 : 3, sel < 0 ? '#9fd0de' : mine ? '#f2b632' : 'rgba(159,208,222,.35)');
    }
    for (let i = packets.length; i--;) if (packets[i].u >= 1) packets.splice(i, 1);
    // Devices the infected PC has just tried flash for a moment.
    for (const i in hits) { if ((hits[i] -= dt) <= 0) { delete hits[i]; continue; } const [x, y] = P(AT[i]); c.globalAlpha = hits[i] * 2; box(c, x, y, 102, 62, 'rgba(255,122,97,.25)', '#ff7a61'); c.globalAlpha = 1; }
    sparks(c, bits, dt); const [hx, hy] = hub; box(c, hx, hy, 104, 26, '#24404a', '#5f8794'); label(c, 'Network switch', hx, hy + 1);
    for (const [e, n] of [[NET, 'Internet'], [UNKNOWN, 'Unknown site'], [SERVERS, 'UEL servers']]) { const [x, y] = P(e), odd = e === UNKNOWN; box(c, x, y, Math.min(94, w * .3), 26, odd ? '#4a2723' : '#24404a', odd ? '#ff7a61' : '#5f8794'); label(c, n, x, y + 1, '#dbe7ea', 12.5); }
    if (cut === LAB) { const [x, y] = P(AT[LAB]); c.strokeStyle = `rgba(255,122,97,${.5 + Math.sin(t * 4) * .3})`; c.lineWidth = 3; c.beginPath(); if (c.roundRect) c.roundRect(x - 52, y - 30, 104, 60, 14); else c.rect(x - 52, y - 30, 104, 60); c.stroke(); }
  });
  const draw = () => {
    nodes.forEach((b, i) => b.setAttribute('aria-pressed', i === sel)); if (sel < 0) { panel.innerHTML = ''; return; }
    const x = DEVICES[sel];
    panel.innerHTML = `<div class="dev open"><p class="top"><span>${x.name}</span>${graph(x.bars)}</p><div class="in"><dl class="facts">${x.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${cleared.has(sel) ? `<p class="why">${x.wrong}</p>` : '<button class="btn red cutoff">Quarantine this device</button>'}</div></div>`;
    const b = panel.querySelector('.cutoff'); if (b) b.onclick = choose; panel.scrollIntoView({ block: 'nearest' });
  };
  nodes.forEach((b, i) => { b.onclick = () => { if (cut === LAB) return; sel = i; draw(); }; });
  const choose = () => {
    cut = sel; cutFor = 2.5; d.view.scrollTop = 0;
    if (!DEVICES[sel].infected) { misses++; cleared.add(sel); draw(); return d.foot(`${bad('Not that one.')} You put it back online. Look at what each device talks to.`); }
    d.points(Math.max(0, 20 - misses * 8)); nodes[LAB].classList.add('caught'); nodes.forEach(b => { b.disabled = true; });
    d.view.querySelector('h1').textContent = 'Lab PC 7 is in quarantine'; d.view.querySelector('.ask').textContent = "It's still trying, but nothing gets out.";
    panel.innerHTML = '<ol class="clues"><li><b>It called the same unknown address every 60 seconds.</b> Malware checks in for orders like this.</li><li><b>It tried 412 devices in 3 minutes.</b> It was looking for its next victim.</li><li><b>invoice_viewer.exe appeared at 12:52.</b> Somebody probably opened a fake invoice.</li></ol>';
    d.foot('Until you stopped it, it could have reached any system.', 'Fix the firewall', firewall);
  };
  d.foot('Quarantine means cutting a device off from everything else.');
}

/* ---------- 2: write the rules and watch them work ---------- */
const FROM = [...new Set(RULES.map(r => r.from))], TO = [...new Set(RULES.map(r => r.to))];
function firewall() {
  const set = allOpen(); firstWrong = null; let busy = false, shot = null; const flow = RULES.map(() => ({ u: Math.random() })), bits = [], lit = {};
  d.show('Task 2 of 2', 20, 'Set the firewall rules', "Everything gets through right now. Block what isn't needed, but keep people working.", `<div class="wall"></div><div class="rules">${RULES.map(r => `<div class="rule" data-r="${r.id}"><p><span>${r.from}</span><b>${icon('arrow-right')}${r.to}</b></p><div class="ab" role="group" aria-label="${r.from} to ${r.to}"><button data-v="1" aria-pressed="true">Allow</button><button data-v="" aria-pressed="false">Block</button></div><small></small></div>`).join('')}</div>`);
  animate(d.view.querySelector('.wall'), (c, w, h, dt) => {
    const bw = Math.min(112, w * .36), px = w < 310 ? 12 : 13, L = bw / 2 + 6, R = w - bw / 2 - 6, mid = w / 2, fy = n => h * (FROM.indexOf(n) + .5) / FROM.length, ty = n => h * (TO.indexOf(n) + .5) / TO.length;
    const road = r => { const a = [L + bw / 2, fy(r.from)], b = [R - bw / 2, ty(r.to)]; return [a, [mid, (a[1] + b[1]) / 2], b]; };
    RULES.forEach((r, i) => {
      const p = road(r), on = set[r.id], now = shot?.r === r; line(c, p.slice(0, 2), now ? '#dbe7ea' : '#4b6f7c'); line(c, p.slice(1), on ? (now ? '#dbe7ea' : '#4b6f7c') : '#24404a', 2, on ? [] : [3, 6]);
      if (shot || busy || still) return; const f = flow[i]; f.u += dt * .42; if (!on && f.u > .48) { const [x, y] = along(p, .48); burst(bits, x, y, '#f2b632', 5); f.u = -.25; } if (f.u > 1) f.u = -Math.random() * .3; if (f.u > 0) dot(c, ...along(p, f.u), 3.5, '#9fd0de');
    });
    c.fillStyle = '#f2b632'; c.globalAlpha = .16; c.fillRect(mid - 9, 0, 18, h); c.globalAlpha = 1; line(c, [[mid, 0], [mid, h]], '#f2b632', 3);
    if (shot) { shot.u = Math.min(shot.end, shot.u + dt / .6 * shot.end); const col = shot.r.good ? '#8fdcab' : '#ff7a61', [x, y] = along(road(shot.r), shot.u); dot(c, x, y, 11, col + '44'); dot(c, x, y, 6, col); if (shot.u >= shot.end && !shot.hit) { shot.hit = true; if (shot.end < 1) burst(bits, x, y, col, 18); else if (lit[shot.r.to] !== '#ff7a61') lit[shot.r.to] = shot.r.good ? '#58a868' : '#ff7a61'; } }
    sparks(c, bits, dt);
    for (const n of FROM) { box(c, L, fy(n), bw, 30, '#24404a', shot?.r.from === n ? '#f2f7f8' : '#5f8794'); label(c, n, L, fy(n) + 1, '#f2f7f8', px); }
    for (const n of TO) { box(c, R, ty(n), bw, 30, '#24404a', lit[n] || '#5f8794'); label(c, n, R, ty(n) + 1, '#f2f7f8', px); }
  });
  const row = r => d.view.querySelector(`[data-r="${r.id}"]`), clear = el => { el.classList.remove('ok', 'no'); el.querySelector('small').textContent = ''; };
  RULES.forEach(r => { const el = row(r), bs = el.querySelectorAll('button'); bs.forEach(b => { b.onclick = () => { if (busy) return; set[r.id] = !!b.dataset.v; clear(el); delete lit[r.to]; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); }; }); });
  const test = () => {
    busy = true; d.foot('<b style="color:#8fdcab">Green</b> is real work. <b style="color:#ff7a61">Red</b> is an attack.', 'Testing', null, true); RULES.forEach(r => clear(row(r))); for (const k in lit) delete lit[k]; let k = 0;
    const step = () => {
      if (k === RULES.length) { shot = null; return settle(); } const r = RULES[k++], el = row(r), allowed = set[r.id]; shot = { r, u: 0, end: allowed ? 1 : .48 }; el.scrollIntoView({ block: 'nearest' });
      d.later(700, () => { el.classList.add(allowed === r.good ? 'ok' : 'no'); el.querySelector('small').textContent = allowed ? r.use : r.stop; el.scrollIntoView({ block: 'nearest' }); d.later(750, step); });
    }; step();
  };
  const settle = () => {
    busy = false; const wrong = wrongRules(set); if (firstWrong === null) { firstWrong = wrong.length; d.points(Math.max(0, 20 - firstWrong * 5)); }
    if (wrong.length) { row(wrong[0]).scrollIntoView({ block: 'nearest' }); return d.foot(`${bad(`${s(wrong.length, 'rule')} to fix.`)} Look for the red ones.`, 'Test again', test); }
    d.foot(`${good('Contained.')} The malware is stuck, and people can work.`, 'Make three decisions', () => decide(d, QUESTIONS.network, finish));
  };
  d.foot('Who needs this to do their work or study?', 'Test the rules', test);
}
const finish = missed => debrief({ id: 'network', name: 'Incident 3: campus network', total: d.total(), missed, line: `${misses ? `Found the infected PC after ${s(misses, 'wrong guess', 'wrong guesses')}` : 'Found the infected PC first time'}, and set ${RULES.length - firstWrong} of ${RULES.length} firewall rules right.`,
  points: [[!misses, misses ? 'You cut off a healthy device first. Check what a device is doing before you act.' : 'You read the evidence and quarantined the right device.'], [!firstWrong, firstWrong ? `${s(firstWrong, 'firewall rule was', 'firewall rules were')} wrong at first. Block by default, then allow what people need.` : 'Your firewall rules were right first time.']],
  terms: [['Segmentation', 'Splitting a network into zones, such as student Wi-Fi and finance, so trouble in one stays there.'], ['Firewall', 'Checks traffic between zones against a list of rules, and blocks what is not allowed.'], ['Least privilege', 'Give people and devices only the access they need, and nothing extra.']],
  talk: "UEL's real network layout isn't public. Why would a university keep that private?", next, again: begin });
