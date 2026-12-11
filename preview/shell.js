// Shared by every incident: the phone, the work screen, scored decisions, debriefs and saved progress.
import { icon } from '../js/icons.js';
import { skyline } from '../js/art.js';
import { EACH } from './content.js';
export { icon };
export const phone = document.getElementById('phone');
export const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const s = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// A reload picks up at the start of the same incident. Nothing leaves the phone.
const KEY = 'first-shift-v2', fresh = () => ({ at: -1, letIn: '', results: {} });
export const state = fresh();
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* private browsing: play without saving */ }
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* same */ } };
export const reset = () => { Object.assign(state, fresh()); save(); };
const focus = () => phone.querySelector('h1')?.focus({ preventScroll: true });

export function card({ time, hour, app, ic, title, body, button, then }) {
  phone.className = '';
  phone.innerHTML = `<main class="lock">${skyline(hour)}<p class="date">Monday, first day</p><p class="clock">${time}</p><div class="gap"></div>
    <div class="note"><p class="from"><span class="app">${icon(ic)}</span><b>${app}</b></p><h1 tabindex="-1">${title}</h1>${body}<button class="btn" id="go" style="margin-top:14px">${button}</button></div></main>`;
  focus(); phone.querySelector('#go').onclick = then;
}
export function page(html) { phone.className = ''; phone.innerHTML = html; focus(); }

// The dark work screen used inside an incident.
export function desk(time) {
  phone.className = 'ingame';
  phone.innerHTML = `<header class="status"><span class="t">${time}</span><span class="pts" aria-live="polite"><b>0</b> points</span></header><main class="view page"></main><footer class="bar" aria-live="polite"></footer>`;
  const view = phone.querySelector('.view'), bar = phone.querySelector('.bar'), pts = phone.querySelector('.pts'); let total = 0, turn = 0;
  return {
    view, bar, total: () => total,
    points(n) { if (!n) return; total += n; pts.querySelector('b').textContent = total; pts.classList.remove('up'); void pts.offsetWidth; pts.classList.add('up'); },
    // A heading with its step and points, then the rest of the screen.
    show(step, worth, title, ask, html) { turn++; view.innerHTML = `<div><p class="step">${step}<span>${worth ? `${worth} points` : ''}</span></p><h1 tabindex="-1">${title.replaceAll('Wi-Fi', '<span class="nb">Wi-Fi</span>')}</h1>${ask ? `<p class="ask">${ask}</p>` : ''}</div>${html}`; view.scrollTop = 0; focus(); },
    foot(text, button, then, off) { bar.innerHTML = `<p class="lead">${text}</p>${button ? `<button class="btn" ${off ? 'disabled' : ''}>${button}</button>` : ''}`; const b = bar.querySelector('.btn'); if (b) b.onclick = then; return b; },
    // Runs later, unless the pair has moved on to another screen.
    later(ms, f) { const t = turn; setTimeout(() => { if (t === turn && document.contains(view)) f(); }, ms); },
  };
}
export const good = t => `<b class="good">${t}</b>`, bad = t => `<b class="bad">${t}</b>`;

// Three questions: pick, lock it in together, then see why.
export function decide(d, questions, then) {
  let i = 0; const missed = [];
  const ask = () => {
    const { q, a } = questions[i], opts = shuffle(a); let sel = -1;
    d.show(`Decision ${i + 1} of ${questions.length}`, EACH, q, '', `<div class="opts">${opts.map(([t], k) => `<button class="opt" aria-pressed="false"><i>${'ABC'[k]}</i><span>${t}</span></button>`).join('')}</div>`);
    const btns = [...d.view.querySelectorAll('.opt')];
    const go = d.foot('Agree on an answer before you lock it in.', 'Lock it in', () => {
      const ok = !!opts[sel][2], right = a.find(o => o[2]); if (ok) d.points(EACH); else missed.push({ q, right: right[0], why: right[1] });
      btns.forEach((b, k) => { b.disabled = true; b.removeAttribute('aria-pressed'); const yes = opts[k][2]; b.classList.add(yes ? 'good' : k === sel ? 'bad' : 'dim'); if (yes || k === sel) { b.querySelector('i').innerHTML = icon(yes ? 'check' : 'x'); b.querySelector('span').insertAdjacentHTML('beforeend', `<small>${opts[k][1]}</small>`); } });
      d.foot(ok ? good(`Right. ${EACH} points.`) : `${bad('Not this time.')} Read why, then carry on.`, i < questions.length - 1 ? 'Next decision' : 'See how you did', () => { if (++i < questions.length) ask(); else then(missed); });
      [...d.view.querySelectorAll('.opt.good, .opt.bad')].at(-1).scrollIntoView({ block: 'nearest' });
    }, true);
    btns.forEach((b, k) => { b.onclick = () => { sel = k; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); go.disabled = false; }; });
  };
  ask();
}

export function debrief({ id, name, total, missed, line, points, terms, talk, next, again }) {
  const right = 3 - missed.length; state.results[id] = { score: total, right, missed, line }; save();
  const title = total >= 85 ? 'Excellent work' : total >= 60 ? 'Solid work' : total >= 35 ? 'You got there' : 'A tough one';
  page(`<main class="view" tabindex="0" style="padding-top:calc(24px + env(safe-area-inset-top))">
    <div><p class="soft">${name}</p><h1 tabindex="-1">${title}</h1></div>
    <div class="stats"><div><b>${total}</b><span>points out of 100</span></div><div><b>${right}/3</b><span>decisions right</span></div></div>
    <ul class="points">${points.map(([ok, t]) => `<li class="${ok ? 'ok' : 'no'}">${icon(ok ? 'circle-check' : 'circle-x')}<span>${t}</span></li>`).join('')}</ul>
    <div><h2 style="margin:4px 0 11px">What you used</h2>${terms.map(([t, x]) => `<div class="term"><h3>${t}</h3><p>${x}</p></div>`).join('')}</div>
    <div class="say"><h2 class="sub">Talk about it</h2><p>${talk}</p></div>
  </main><footer class="bar"><div class="row2"><button class="btn alt" id="again">Try again</button><button class="btn" id="next">Carry on</button></div></footer>`);
  phone.querySelector('#again').onclick = again; phone.querySelector('#next').onclick = next;
}
