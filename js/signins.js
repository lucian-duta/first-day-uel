// Incident 2: judge sign-ins by hand, see what MFA changes, then catch the people who were tricked.
import { icon, card, desk, decide, debrief, shuffle, state, s, good, bad } from './shell.js';
import { SIGNINS, MFA_LOG, QUESTIONS } from './content.js';
let d, next, right, caught;
export default function start(done) {
  next = done;
  card({ time: '11:00', hour: 10, app: 'Incident 2: account under attack', ic: 'shield-check', title: 'Somebody is signing in as our staff',
    body: '<p>A criminal has bought a list of stolen UEL passwords. Every password they type is correct, so the system lets them in.</p><p style="margin-top:8px"><b>Decide which sign-ins are real.</b> Then make the stolen passwords useless.</p>', button: 'Check the sign-ins', then: begin });
}
function begin() {
  d = desk('11:00'); right = 0; caught = 0; state.letIn = '';
  const real = shuffle(SIGNINS.filter(x => !x.fake)), fake = shuffle(SIGNINS.filter(x => x.fake)), n = Math.random() < .5 ? 2 : 3;
  review(shuffle([...real.slice(0, n), ...fake.slice(0, 5 - n)]), 0);
}
const facts = x => `<dl class="facts"><dt>Password</dt><dd>Correct</dd><dt>Place</dt><dd>${x.place}</dd><dt>Device</dt><dd>${x.dev}</dd><dt>Also known</dt><dd>${x.note}</dd></dl>`;
function review(list, i) {
  const x = list[i];
  d.show(`Task 1 of 2, sign-in ${i + 1} of ${list.length}`, 4, x.name, 'Is this really them?', `<div class="sheet2">${facts(x)}</div>`);
  d.foot('One odd detail is not proof. Look at all of them.');
  d.bar.insertAdjacentHTML('beforeend', `<div class="row2"><button class="btn alt">${icon('x')}Block</button><button class="btn alt">${icon('check')}Allow</button></div>`);
  d.bar.querySelectorAll('.row2 .btn').forEach((b, allow) => { b.onclick = () => {
    const ok = !!allow === !x.fake; if (ok) { right++; d.points(4); } else if (x.fake) state.letIn = x.name;
    d.view.querySelector('.sheet2').classList.add(ok ? 'good' : 'bad');
    d.view.insertAdjacentHTML('beforeend', `<div class="note2 ${ok ? 'good' : 'bad'}"><b>${ok ? (x.fake ? 'Right. It was the attacker.' : `Right. It really was ${x.name.split(' ')[0]}.`) : (x.fake ? 'You let the attacker in.' : `You locked out the real ${x.name.split(' ')[0]}.`)}</b><p>${x.why}</p></div>`);
    d.foot(ok ? good('4 points.') : bad('No points this time.'), i < list.length - 1 ? 'Next sign-in' : 'Carry on', () => i < list.length - 1 ? review(list, i + 1) : flood());
    d.view.lastElementChild.scrollIntoView({ block: 'nearest' });
  }; });
}
function flood() {
  // The two dots that get through match the two tricked people in the log.
  const through = [37, 64];
  d.show('Task 2 of 2', 20, 'Now 100 arrive at once', 'Each dot is an attacker with a correct password. Nobody can check these by hand.', `<div class="dots100" role="img" aria-label="100 attempted sign-ins">${'<i></i>'.repeat(100)}</div><p class="tally"><b>100</b> of 100 would get in</p>`);
  const dots = [...d.view.querySelectorAll('.dots100 i')], tally = d.view.querySelector('.tally');
  d.foot('MFA asks for a second proof, such as a code on your phone.', 'Switch on MFA', () => {
    d.foot('Checking for a second proof.', 'Working', null, true); let n = 0;
    const step = () => { for (let k = 0; k < 4 && n < 100; k++, n++) dots[n].className = through.includes(n) ? 'in' : 'out'; tally.innerHTML = `<b>${100 - dots.filter(x => x.className === 'out').length}</b> of 100 would get in`; if (n < 100) return d.later(45, step);
      d.foot(`${good('98 stopped.')} A stolen password is no longer enough. But 2 still got through.`, 'Find out how', log); }; step();
  });
}
function log() {
  const rows = shuffle(MFA_LOG), sel = new Set();
  d.show('Task 2 of 2', 20, 'Who was tricked?', 'These four passed MFA. Two of them are the attacker. Tap the two accounts to lock.', `<div class="opts">${rows.map(r => `<button class="opt" aria-pressed="false"><i>${icon('user')}</i><span>${r.name}<small>${r.dev}</small><small>${r.note}</small></span></button>`).join('')}</div>`);
  const btns = [...d.view.querySelectorAll('.opt')];
  const go = d.foot('How did each person prove who they are?', 'Lock two accounts', () => {
    caught = [...sel].filter(k => rows[k].fake).length; d.points(caught * 10);
    btns.forEach((b, k) => { b.disabled = true; b.removeAttribute('aria-pressed'); const r = rows[k], ok = sel.has(k) === !!r.fake; b.classList.add(r.fake ? (ok ? 'good' : 'bad') : ok ? 'dim2' : 'bad'); b.querySelector('i').innerHTML = icon(ok ? 'check' : 'x'); b.querySelector('span').insertAdjacentHTML('beforeend', `<small class="because">${r.why}</small>`); if (!ok && r.fake) state.letIn = r.name; });
    d.foot(caught === 2 ? good('Both found. 20 points.') : `${bad(`${caught} of 2 found.`)} Read why, then carry on.`, 'Make three decisions', () => decide(d, QUESTIONS.signins, finish));
  }, true);
  btns.forEach((b, k) => { b.onclick = () => { if (sel.has(k)) sel.delete(k); else if (sel.size < 2) sel.add(k); b.setAttribute('aria-pressed', sel.has(k)); go.disabled = sel.size !== 2; }; });
}
const finish = missed => debrief({ id: 'signins', name: 'Incident 2: account under attack', total: d.total(), missed, line: `Judged ${right} of 5 sign-ins correctly, and found ${caught} of 2 tricked accounts.`,
  points: [[right >= 4, `You judged ${right} of 5 sign-ins correctly by hand.`], [true, 'MFA then stopped 98 of 100 on its own, in seconds.'], [caught === 2, caught === 2 ? 'You spotted both people who were tricked.' : 'MFA can be beaten by tricking a person. Look at how they approved it.']],
  terms: [['Multi-factor authentication (MFA)', 'Two different kinds of proof, such as a password and your phone. It is mandatory for UEL staff and students, and Microsoft Authenticator is recommended.'], ['MFA fatigue', 'Sending prompt after prompt until somebody approves one to make it stop.'], ['Impossible travel', 'Two sign-ins too far apart for one person to have made both.']],
  talk: 'MFA takes a few extra seconds every time you sign in. How would you convince somebody who finds it annoying?', next, again: begin });
