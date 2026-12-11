// Incident 1: work out which attack breaks each password, then build one that survives.
import { icon, card, desk, decide, debrief, shuffle, s, good, bad } from './shell.js';
import { ATTACKS, STAFF, GUESSES, WORDS, TILES, CHECKS, MAX_PARTS, GOAL_YEARS, YEAR, QUESTIONS, crackSeconds, holds, timeText, advice } from './content.js';
const TINT = ['#2e9cc4', '#f2b632', '#e8704a', '#58a868', '#9fb7be'];
let d, next, firstTime, tries;
export default function start(done) {
  next = done;
  card({ time: '09:00', hour: 8.5, app: 'Incident 1: password audit', ic: 'key-round', title: 'Find our weak passwords before a criminal does',
    body: `<p>Security teams attack their own accounts to see which ones fall. Today it's your turn, on five members of staff.</p><p style="margin-top:8px">You have written permission. Without it, this is a crime under the Computer Misuse Act 1990.</p>`, button: 'Start the audit', then: begin });
}
function begin() { d = desk('09:00'); firstTime = 0; tries = 0; audit(); }

function audit() {
  const done = STAFF.map(() => null), miss = STAFF.map(() => []); let open = 0, busy = false;
  d.show('Task 1 of 2', 20, 'Which attack gets in?', 'Read what we know about each person, then choose the attack that would work.', '<div class="devs"></div>');
  const box = d.view.querySelector('.devs');
  const draw = () => {
    box.innerHTML = STAFF.map((p, i) => `<div class="dev ${open === i ? 'open' : ''}"><button class="top" data-i="${i}" aria-expanded="${open === i}"><i class="face" style="background:${TINT[i]}">${p.name.split(' ').map(w => w[0]).join('')}</i><span>${p.name}<small>${p.role}</small></span>${done[i] ? `<em class="${p.pw ? 'red' : 'green'}">${p.pw ? 'Cracked' : 'Strong'}</em>` : icon('lock')}</button>
      ${open !== i ? '' : `<div class="in"><p>${p.clue}</p>${done[i] ? `${p.pw ? `<p class="pw">${p.pw}</p>` : ''}<p class="${p.pw ? 'why' : 'yay'}">${p.why}</p>` : `<div class="acts">${ATTACKS.map(a => `<button data-a="${a.id}" ${miss[i].includes(a.id) ? 'disabled' : ''}>${a.name}<small>${a.what}</small></button>`).join('')}</div><p class="term-line" hidden></p>${miss[i].length ? `<p class="why">${ATTACKS.find(a => a.id === miss[i].at(-1)).miss}</p>` : ''}`}</div>`}</div>`).join('');
    box.querySelectorAll('.top').forEach(b => { b.onclick = () => { if (busy) return; open = open === +b.dataset.i ? -1 : +b.dataset.i; draw(); box.querySelector('.open')?.scrollIntoView({ block: 'nearest' }); }; });
    box.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => run(b.dataset.a); });
  };
  const status = () => { const n = done.filter(Boolean).length; if (n === STAFF.length) d.foot(good('Audit finished.') + ' Dan needs a better password.', 'Build a new one', build); else d.foot(`${n} of ${STAFF.length} accounts checked`); };
  const run = id => {
    const i = open, p = STAFF[i]; if (busy) return; busy = true;
    const settle = () => {
      busy = false;
      if (p.answer === id) { done[i] = id; d.points([4, 2][miss[i].length] || 0); if (!miss[i].length) firstTime++; } else miss[i].push(id);
      draw(); status(); box.querySelector('.open')?.scrollIntoView({ block: 'nearest' });
    };
    if (id === 'strong') return settle();
    box.querySelectorAll('[data-a]').forEach(b => { b.disabled = true; b.classList.toggle('on', b.dataset.a === id); }); box.querySelector('.in .why')?.remove();
    const line = box.querySelector('.term-line'), list = shuffle(GUESSES[id]); line.hidden = false; line.scrollIntoView({ block: 'nearest' }); d.foot(`Running: ${ATTACKS.find(a => a.id === id).name.toLowerCase()}`);
    let k = 0; const tick = () => { if (k === 14) return settle(); line.textContent = `trying ${list[k++ % list.length]}`; d.later(90, tick); }; tick();
  };
  draw(); status();
}

function build() {
  const tray = shuffle([...shuffle(WORDS).slice(0, 4).map(text => ({ text, kind: 'word' })), ...TILES]); let parts = [], busy = false;
  const aim = `${GOAL_YEARS.toLocaleString('en-GB')} years`, span = Math.log10(GOAL_YEARS * YEAR * 10);
  const spot = x => Math.max(2, Math.min(100, Math.log10(Math.max(1, x)) / span * 100));
  d.show('Task 2 of 2', 20, 'Build Dan a strong password', `The attacker has read Dan's Instagram. Aim for ${aim}.`, `<div class="pwbox"><p aria-live="polite"></p></div>
    <div class="scale"><div class="track2"><i></i><u style="left:${spot(GOAL_YEARS * YEAR)}%"></u></div><p>${[['1 second', 1], ['1 day', 86400], ['1 year', YEAR], [aim, GOAL_YEARS * YEAR]].map(([t, x]) => `<span style="left:${spot(x)}%">${t}</span>`).join('')}</p></div><p class="checks"></p><div class="parts">${tray.map((p, i) => `<button class="part" data-p="${i}">${p.text}</button>`).join('')}</div>`);
  const fill = d.view.querySelector('.track2 i');
  const draw = () => {
    d.view.querySelector('.pwbox p').innerHTML = parts.map(p => p.text).join('<wbr>') || 'Tap up to six parts';
    d.view.querySelector('.pwbox').classList.toggle('empty', !parts.length);
    d.view.querySelector('.checks').innerHTML = CHECKS.map(([t, ok]) => { const y = ok(parts); return `<span class="${y ? 'yes' : ''}">${icon(y ? 'circle-check' : 'circle-x')}${t}</span>`; }).join('');
    d.view.querySelectorAll('.part').forEach((b, i) => { const on = parts.includes(tray[i]); b.setAttribute('aria-pressed', on); b.disabled = busy || (!on && parts.length >= MAX_PARTS); });
  };
  const ready = text => { d.foot(text, 'Attack it', attack, !parts.length || busy); };
  d.view.querySelectorAll('.part').forEach((b, i) => { b.onclick = () => { const p = tray[i]; parts = parts.includes(p) ? parts.filter(q => q !== p) : [...parts, p]; fill.style.cssText = 'width:0;transition:none'; draw(); ready('You choose when the attack starts.'); }; });
  const attack = () => {
    busy = true; tries++; draw(); const secs = crackSeconds(parts), ok = holds(parts); fill.style.cssText = `width:${spot(secs)}%;background:${ok ? '#58a868' : '#ff7a61'}`;
    d.foot('Your cracker is running.', 'Attacking', null, true); d.view.querySelector('.pwbox').scrollIntoView({ block: 'start' });
    d.later(1500, () => {
      busy = false; draw();
      if (!ok) return ready(`${bad(`Cracked in ${timeText(secs)}.`)} ${advice(parts)}`);
      d.view.querySelectorAll('.part').forEach(b => { b.disabled = true; }); d.points(Math.max(5, 20 - 5 * Math.max(0, tries - 2)));
      d.foot(`${good(`It would take ${timeText(secs)}.`)} Random words made it long. The number and symbol multiplied the work.`, 'Make three decisions', () => decide(d, QUESTIONS.passwords, finish));
    });
  };
  draw(); ready('You choose when the attack starts.');
}
const finish = missed => debrief({ id: 'passwords', name: 'Incident 1: password audit', total: d.total(), missed, line: `Chose the right attack first time for ${firstTime} of ${STAFF.length} accounts.`,
  points: [[firstTime >= 4, `You matched ${firstTime} of ${STAFF.length} accounts to the right attack first time.`], [tries <= 2, `You built a password that lasts over ${GOAL_YEARS.toLocaleString('en-GB')} years in ${s(tries, 'try', 'tries')}.`]],
  terms: [['Password audit', 'Testing your own passwords to find weak ones first. It is always done with permission.'], ['Long, mixed and random', 'Length makes guessing slow. Numbers and symbols make it slower still, but only if they are unpredictable.'], ['Password manager', 'Creates and remembers a different strong password for every account.']],
  talk: "Lin has the strongest password on the list. How could an attacker still get into Lin's account?", next, again: begin });
