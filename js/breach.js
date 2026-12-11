// Incident 4: find the personal data in the stolen files, then write the report to the DPO.
import { icon, card, desk, decide, debrief, shuffle, state, s, good, bad } from './shell.js';
import { DOCS, REPORT, FACTS, QUESTIONS } from './content.js';
import { still } from './map.js';
// Plays a movement, then carries on. With reduced motion it carries straight on.
const move = (el, frames, ms, easing = 'cubic-bezier(.3,.7,.2,1)') => still || !el?.animate ? Promise.resolve() : el.animate(frames, { duration: ms, easing, fill: 'both' }).finished.catch(() => {});
let d, next, slips, wrong;
export default function start(done) {
  next = done;
  card({ time: '15:00', hour: 16, app: 'Incident 4: data breach', ic: 'triangle-alert', title: 'Files have been stolen',
    body: `<p>${state.letIn ? `This morning an attacker got in as ${state.letIn} and was missed. They have used the account to copy some files.` : 'You stopped the attackers this morning. But a member of staff left a laptop signed in on a train, and somebody copied its files.'}</p><p style="margin-top:8px"><b>Work out who is at risk,</b> then report it to the Data Protection Officer (DPO).</p>`, button: 'Open the files', then: begin });
}
function begin() { d = desk('15:00'); slips = 0; wrong = 0; theft(); }
// What happened: the files being copied, like a copy window on the attacker's screen.
function theft() {
  d.show('What happened', 0, 'The files are being copied', 'Copying leaves the originals in place, so nobody noticed at first.', `<div class="copy"><p><span>${icon('user')}Staff account</span>${icon('arrow-right')}<span class="them">${icon('triangle-alert')}Unknown device</span></p>${DOCS.slice(1).map((x, i) => `<div class="row" style="--n:${i}"><b>${x.file}</b><em>Copied</em><div><i></i></div></div>`).join('')}</div>`);
  d.foot('The attacker has three files. Is anybody at risk?', 'Look inside them', () => file(0));
}
function file(i) {
  const doc = DOCS[i], practice = i === 0; let over = false, at = null;
  d.show(practice ? 'Practice' : `Task 1 of 2, file ${i} of ${DOCS.length - 1}`, practice ? 0 : 20, 'Black out the personal data', practice ? 'Rub across the name with your finger, or tap it.' : 'Personal data is anything about a person you could identify.',
    `<div class="paper in"><p class="file">${doc.file}</p>${doc.lines.map(l => `<p>${l.split(/(\[[^\]]+\])/).filter(x => x.trim()).map(x => x[0] === '[' ? `<span class="tk" data-k="1">${x.slice(1, -1)}</span>` : `<span class="tk">${x.trim()}</span>`).join(' ')}</p>`).join('')}</div><p class="found" aria-live="polite"></p>`);
  const tks = [...d.view.querySelectorAll('.tk')], left = () => tks.filter(t => t.dataset.k && !t.classList.contains('black')).length;
  const slip = text => { if (!practice) slips++; wait(text); };
  const wait = text => d.foot(text, practice ? '' : "That's everything", () => left() ? slip(`${bad('Not yet.')} Somebody could still be identified from this.`) : end());
  const mark = t => {
    if (over || t.classList.contains('black') || t.classList.contains('no')) return;
    if (t.dataset.k) { t.style.backgroundSize = ''; t.classList.add('black'); const kind = doc.kinds[keys.indexOf(t)]; found.insertAdjacentHTML('beforeend', `<span class="${kind === 'Health' ? 'special' : ''}">${icon('shield-check')}${kind}</span>`); if (practice) end(); }
    else { t.style.backgroundSize = ''; t.classList.add('no'); move(t, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 260); slip(`${bad("That isn't about a person.")} Leave it in.`); d.later(1100, () => t.classList.remove('no')); }
  };
  const last = i === DOCS.length - 1, paper = d.view.querySelector('.paper'), found = d.view.querySelector('.found'), keys = tks.filter(t => t.dataset.k);
  const end = () => {
    over = true; if (last) d.points(Math.max(0, 20 - slips * 4));
    paper.insertAdjacentHTML('beforeend', `<span class="stamp2 ${doc.kinds.includes('Health') ? 'special' : doc.kinds.length ? '' : 'safe'}">${doc.stamp}</span>`);
    const b = d.foot(doc.end, practice ? 'Open the stolen files' : last ? 'Write the report' : 'Next file', async () => { b.disabled = true; await move(paper, [{ transform: 'none' }, { transform: 'translateX(-115%) rotate(-7deg)' }], 300, 'ease-in'); last ? report() : file(i + 1); });
  };
  // The ink follows the finger. Only a rub along a phrase counts, so passing over one on the way elsewhere does not.
  const hit = (x, y) => tks.find(t => { const r = t.getBoundingClientRect(); return x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 2 && y <= r.bottom + 2; });
  const free = t => t && !over && !t.classList.contains('black') && !t.classList.contains('no');
  const lift = () => { if (at?.t) { at.t.classList.remove('inking'); at.t.style.backgroundSize = ''; } };
  const touch = (t, x) => { lift(); at = { t, x, from: x, far: 0 }; if (free(t)) { const r = t.getBoundingClientRect(); t.style.backgroundPosition = x > r.left + r.width / 2 ? '100% 0' : '0 0'; t.classList.add('inking'); } };
  paper.onpointerdown = e => { try { paper.setPointerCapture(e.pointerId); } catch { /* already gone */ } touch(hit(e.clientX, e.clientY), e.clientX); };
  paper.onpointermove = e => {
    if (!at) return; const t = hit(e.clientX, e.clientY); if (t !== at.t) return touch(t, e.clientX);
    at.far = Math.max(at.far, Math.abs(e.clientX - at.from)); if (!free(t)) return;
    const u = at.far / t.offsetWidth; t.style.backgroundSize = `${Math.min(100, u * 100 + 8)}% 100%`; if (u > .5) { t.classList.remove('inking'); mark(t); }
  };
  paper.onpointerup = () => { const a = at; lift(); at = null; if (free(a?.t) && a.far < 5) mark(a.t); }; paper.onpointercancel = () => { lift(); at = null; };
  wait(practice ? 'Nothing counts yet.' : 'Agree on each one before you mark it.');
}
function report() {
  const tray = shuffle(FACTS), used = new Set(); let k = 0, flying = false;
  d.show('Task 2 of 2', 20, 'Report it to the DPO', 'Choose a fact to answer each question. Leave out anything else.', `<div class="mail"><p><span>To</span><b>dpo@uel.ac.uk</b></p><dl>${REPORT.map(([id, q]) => `<div data-s="${id}"><dt>${q}</dt><dd></dd></div>`).join('')}</dl></div><div class="picks"></div>`);
  const draw = () => {
    REPORT.forEach(([id], n) => d.view.querySelector(`[data-s="${id}"]`).classList.toggle('now', n === k));
    d.view.querySelector('.picks').innerHTML = k === REPORT.length ? '' : tray.map((f, i) => used.has(i) ? '' : `<button data-i="${i}">${f[1]}</button>`).join('');
    d.view.querySelectorAll('.picks button').forEach(b => { b.onclick = () => choose(+b.dataset.i); });
  };
  const choose = async i => {
    if (flying) return;
    const f = tray[i], [id, q] = REPORT[k];
    const from = d.view.querySelector(`.picks [data-i="${i}"]`);
    if (f[0] !== id) { wrong++; move(from, [{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 280); return d.foot(f[0] ? `${bad('True, but')} it doesn't answer "${q}"` : `${bad('Leave that out.')} ${f[2]}`); }
    const a = from.getBoundingClientRect(), z = d.view.querySelector(`[data-s="${id}"]`).getBoundingClientRect(); flying = true; from.style.zIndex = 3;
    await move(from, [{ transform: 'none' }, { transform: `translate(${z.left - a.left}px, ${z.top - a.top}px) scale(.85)`, opacity: .4 }], 320); flying = false;
    used.add(i); d.view.querySelector(`[data-s="${id}"] dd`).textContent = f[1]; k++; draw();
    if (k < REPORT.length) return d.foot(`Question ${k + 1} of ${REPORT.length}`);
    d.points(Math.max(0, 20 - wrong * 5)); d.view.scrollTop = 0;
    d.foot('Short, factual and no blame. This is a simulation, so nothing is really sent.', 'Send the report', send);
  };
  draw(); d.foot(`Question 1 of ${REPORT.length}`);
}
async function send() {
  d.foot('Sending it to the DPO.', 'Sending', null, true);
  await move(d.view.querySelector('.mail'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(.35)', opacity: 1, offset: .45 }, { transform: 'translate(60%, -130%) scale(.12) rotate(14deg)', opacity: 0 }], 900, 'ease-in-out');
  d.show('Task 2 of 2', 20, 'The DPO has your report', 'Ten minutes from finding out to reporting it. Now the right people can act.', `<div class="line3">${[['triangle-alert', '15:00', 'We found out'], ['mail', '15:10', 'You told the DPO'], ['search', 'Next', 'The DPO judges the risk to Aisha and Leo'], ['clock', 'Before the deadline', 'The DPO tells the regulator, if people are at risk']].map(([ic, t, x], n) => `<div style="--n:${n}" class="${n < 2 ? 'done' : ''}"><i>${icon(ic)}</i><p><b>${t}</b>${x}</p></div>`).join('')}</div>`);
  d.foot('Reporting late leaves everybody less time to help.', 'Make three decisions', () => decide(d, QUESTIONS.breach, finish));
}
const finish = missed => debrief({ id: 'breach', name: 'Incident 4: data breach', total: d.total(), missed, line: slips + wrong ? `Reported the breach, with ${s(slips + wrong, 'slip')} on the way.` : 'Found all the personal data and reported it without a slip.',
  points: [[!slips, slips ? `You found all the personal data, with ${s(slips, 'slip')} on the way.` : 'You found all the personal data without a slip.'], [!wrong, wrong ? `You tried ${s(wrong, 'answer')} that didn't belong in the report.` : 'Your report had exactly the facts the DPO needs.']],
  terms: [['Personal data', 'Anything about a person who can be identified. Health details are special category data and need extra protection.'], ['Data Protection Officer (DPO)', 'Makes sure UEL follows data protection law. Staff report a breach straight away, at dpo@uel.ac.uk.'], ['UK GDPR', 'The law on using personal data. If a breach puts people at risk, the regulator must be told within 72 hours.']],
  talk: 'Aisha and Leo are the two students in those files. What would you tell each of them, and how?', next, again: begin });
