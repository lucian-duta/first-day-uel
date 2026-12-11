import { state, save, reset } from './state.js';
import { icon } from './icons.js';
import { skyline } from './art.js';
import { isMuted, setMuted, unlock, sfx } from './sound.js';
import pass from './scenes/pass.js';
import wifi from './scenes/wifi.js';
import mfa from './scenes/mfa.js';
import devices from './scenes/devices.js';
import messages from './scenes/messages.js';
import prompts from './scenes/prompts.js';
import laptop from './scenes/laptop.js';

const SCENES = [pass, wifi, mfa, devices, messages, prompts, laptop];
const phone = document.getElementById('phone');
let cleanups = [];
const clean = () => { cleanups.forEach(f => f()); cleanups = []; };
const go = (phase, i = state.i) => { state.phase = phase; state.i = i; save(); render(); };
const hourOf = t => { const [h, m] = t.split(':'); return +h + m / 60; };
const total = () => Math.round(SCENES.reduce((n, s) => n + (state.results[s.id]?.score || 0), 0) / SCENES.length);

function render() {
  clean();
  if (state.phase === 'end' || state.i >= SCENES.length) return report();
  ({ welcome, lock, play, debrief })[state.phase]();
  phone.querySelector('h1')?.setAttribute('tabindex', '-1');
  phone.querySelector('h1')?.focus({ preventScroll: true });
}

function welcome() {
  phone.innerHTML = `<main class="lock">${skyline(8.5)}
    <p class="date">Monday, first week</p><p class="clock">08:15</p><div class="gap"></div>
    <div class="note"><h1>First Day at UEL</h1>
      <p>For the next 20 minutes, this is your phone. Get through your first day on campus.</p>
      <p style="margin-top:8px">Somebody else wants your student account. What you choose in the morning decides what they can do to you in the afternoon.</p>
      <button class="btn" id="go" style="margin-top:14px">Start the day</button></div></main>`;
  phone.querySelector('#go').onclick = () => { state.startedAt = Date.now(); go('lock', 0); };
}

function lock() {
  const s = SCENES[state.i], text = typeof s.text === 'function' ? s.text(state.flags) : s.text;
  const todo = typeof s.todo === 'function' ? s.todo(state.flags) : s.todo;
  phone.innerHTML = `<main class="lock">${skyline(hourOf(s.time))}
    <p class="date">Monday, first week</p><p class="clock">${s.time}</p><div class="gap"></div>
    <div class="note"><p class="from"><span class="app">${icon(s.icon)}</span><b>${s.app}</b><span>${state.i + 1} of ${SCENES.length}</span></p>
      <h1>${s.title}</h1><p>${text}</p>
      ${todo.length ? `<ol class="todo">${todo.map(t => `<li><span>${t}</span></li>`).join('')}</ol>` : '<div style="height:14px"></div>'}
      <button class="btn" id="go">${s.game ? 'Play' : 'Open'}</button></div></main>`;
  phone.querySelector('#go').onclick = () => { unlock(); go('play'); };
}

function play() {
  const s = SCENES[state.i];
  phone.innerHTML = `<header class="status"><span class="t">${s.time}</span>
    <span class="dots" role="img" aria-label="Part ${state.i + 1} of ${SCENES.length}">${SCENES.map((_, k) => `<i class="${k < state.i ? 'done' : k === state.i ? 'now' : ''}"></i>`).join('')}</span>
    ${s.game ? '<button class="mute"></button>' : ''}<button class="skip">Skip</button></header><main class="view" tabindex="0"></main><footer class="bar"></footer>`;
  const view = phone.querySelector('.view'), bar = phone.querySelector('.bar'), skip = phone.querySelector('.skip');
  const mute = phone.querySelector('.mute'), label = () => { mute.textContent = isMuted() ? 'Sound off' : 'Sound on'; };
  if (mute) { label(); mute.onclick = () => { setMuted(!isMuted()); label(); }; phone.classList.add('ingame'); cleanups.push(() => phone.classList.remove('ingame')); }
  // Playing again wipes what the last attempt leaked.
  if (s.leaks) state.flags.leaks = state.flags.leaks.filter(l => !s.leaks.includes(l));
  let finished = false, armed = 0;
  const done = r => {
    if (finished) return; finished = true;
    const score = Math.max(0, Math.min(100, Math.round(r.score))), best = Math.max(score, state.results[s.id]?.best || 0);
    state.results[s.id] = { score, best, tally: r.tally, head: r.head, points: r.points || [], log: r.log, skipped: !!r.skipped };
    go('debrief');
  };
  skip.onclick = () => {
    if (armed) return done({ score: 0, skipped: true, head: 'You skipped this part', points: [], log: s.skipLog });
    skip.textContent = 'Tap again to skip'; armed = setTimeout(() => { armed = 0; skip.textContent = 'Skip'; }, 3000);
  };
  cleanups.push(() => clearTimeout(armed));
  s.mount({
    clean(f) { cleanups.push(f); },
    view, bar, phone, flags: state.flags, save, done, icon,
    set(html, foot = '') { view.innerHTML = html; bar.innerHTML = foot; view.scrollTop = 0; },
    every(ms, f) { const t = setInterval(f, ms); cleanups.push(() => clearInterval(t)); return () => clearInterval(t); },
    after(ms, f) { const t = setTimeout(f, ms); cleanups.push(() => clearTimeout(t)); },
    buzz() { try { navigator.vibrate?.(60); } catch { /* not supported */ } },
  });
}

function debrief() {
  const s = SCENES[state.i], r = state.results[s.id];
  if (!r) return go('lock');
  const last = state.i === SCENES.length - 1;
  phone.innerHTML = `<main class="view" tabindex="0" style="padding-top:calc(24px + env(safe-area-inset-top))">
    <div><p class="soft">${s.name}</p><h1>${r.head}</h1>${s.game && !r.skipped ? `<p class="big" style="margin-top:10px"><span id="count">${r.score}</span><small> / 100</small></p><div class="meter" style="margin:10px 0 12px"><i class="fill" style="--s:${r.score / 100};background:${r.score >= 70 ? 'var(--ok)' : r.score >= 40 ? 'var(--sun)' : 'var(--bad)'}"></i></div>${r.best > r.score ? `<p>Your best is ${r.best}</p>` : ''}${r.tally ? `<p class="soft">${r.tally}</p>` : ''}` : r.skipped ? '' : `<p style="margin-top:6px"><span class="tag">${r.score} out of 100</span></p>`}</div>
    ${r.points.length ? `<ul class="points">${r.points.map(([ok, t]) => `<li class="${ok ? 'ok' : 'no'}">${icon(ok ? 'circle-check' : 'circle-x')}<span>${t}</span></li>`).join('')}</ul>` : ''}
    <div class="attacker"><b>What the attacker saw</b>${r.log}</div>
    <div><h2 style="margin:20px 0 11px">Terms to know</h2>${s.terms.map(([t, d]) => `<div class="term"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </main><footer class="bar">${s.game ? '<button class="btn alt" id="replay">Play it again</button>' : ''}<button class="btn" id="go">${last ? 'See how your day went' : 'Carry on with the day'}</button></footer>`;
  if (s.game && !r.skipped && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const el = phone.querySelector('#count'), t0 = performance.now(); let id; const f = n => { const u = Math.min(1, (n - t0) / 800); el.textContent = Math.round(r.score * (1 - (1 - u) ** 3)); if (u < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); cleanups.push(() => cancelAnimationFrame(id)); }
  const again = phone.querySelector('#replay'); if (again) again.onclick = () => { unlock(); go('play'); };
  phone.querySelector('#go').onclick = () => {
    if (last) { state.endedAt = Date.now(); go('end'); } else go('lock', state.i + 1);
  };
}

function report() {
  const n = total(), mins = Math.max(1, Math.round((state.endedAt - state.startedAt) / 60000));
  const head = n >= 85 ? 'They gave up on you' : n >= 65 ? 'You kept them out, mostly' : n >= 40 ? 'A close day' : 'They had a good day';
  const weak = SCENES.filter(s => (state.results[s.id]?.score || 0) < 70).sort((a, b) => (state.results[a.id]?.score || 0) - (state.results[b.id]?.score || 0)).slice(0, 2);
  phone.innerHTML = `<main class="view" tabindex="0" style="padding-top:calc(24px + env(safe-area-inset-top))">
    <div><p class="soft">17:00, end of the day</p><h1>${head}</h1><p class="big" style="margin-top:12px">${n}<small> / 100</small></p><p class="soft">Finished in ${mins} minute${mins === 1 ? '' : 's'}</p></div>
    <div class="list">${SCENES.map(s => { const r = state.results[s.id]; const v = r?.score || 0;
      return `<div class="barrow"><span>${s.name}</span><span>${r?.skipped ? '–' : v}</span><div class="meter"><i style="transform:scaleX(${v / 100});background:${v >= 70 ? 'var(--ok)' : v >= 40 ? 'var(--sun)' : 'var(--bad)'}"></i></div></div>`; }).join('')}</div>
    ${weak.length ? `<div class="say"><h2 class="sub">Worth another look</h2><p>${weak.map(s => s.name).join(' and ')}.</p></div>` : ''}
    <div><h2 style="margin:20px 0 11px">The attacker's day</h2><div class="attacker">${SCENES.map(s => `<p style="margin-bottom:9px"><span style="color:var(--sun)">${s.time}</span> ${state.results[s.id]?.log || ''}</p>`).join('')}</div></div>
    <div><h2 style="margin:20px 0 11px">Do these on your real phone tonight</h2><ol class="todo">
      <li><span>Turn on MFA for your email account. Whoever controls your email can reset everything else.</span></li>
      <li><span>Change any password you use in more than one place, and keep the new ones in a password manager.</span></li>
      <li><span>Install the waiting update, and check that Find My Device is on.</span></li></ol></div>
    <p class="small soft">This is a training game. The people, messages, networks and servers in it are made up, and it isn't official UEL policy.</p>
  </main><footer class="bar"><button class="btn alt" id="again">Play again</button></footer>`;
  const b = phone.querySelector('#again'); let armed = false;
  b.onclick = () => { if (armed) { reset(); render(); } else { armed = true; b.textContent = 'Tap again to clear your results'; } };
}
// A quick double tap must not land on whatever button appears next in the same place.
let last = { t: 0, x: 0, y: 0 };
document.addEventListener('click', e => {
  const near = Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40, soon = e.timeStamp - last.t < 350;
  // A blocked tap does not restart the timer, so tapping repeatedly never locks anyone out.
  if (soon && near && !e.target.closest('.pad, .chip, .skip, #again')) { e.stopPropagation(); e.preventDefault(); return; }
  last = { t: e.timeStamp, x: e.clientX, y: e.clientY };
}, true);
render();
