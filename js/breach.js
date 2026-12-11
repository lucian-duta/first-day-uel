// Incident 4: find the personal data in the stolen files, then write the report to the DPO.
import { icon, card, desk, decide, debrief, shuffle, state, s, good, bad } from './shell.js';
import { DOCS, REPORT, FACTS, QUESTIONS } from './content.js';
let d, next, slips, wrong;
export default function start(done) {
  next = done;
  card({ time: '15:00', hour: 16, app: 'Incident 4: data breach', ic: 'triangle-alert', title: 'Files have been stolen',
    body: `<p>${state.letIn ? `This morning an attacker got in as ${state.letIn} and was missed. They have used the account to copy some files.` : 'You stopped the attackers this morning. But a member of staff left a laptop signed in on a train, and somebody copied its files.'}</p><p style="margin-top:8px"><b>Work out who is at risk,</b> then report it to the Data Protection Officer (DPO).</p>`, button: 'Open the files', then: begin });
}
function begin() { d = desk('15:00'); slips = 0; wrong = 0; file(0); }
function file(i) {
  const doc = DOCS[i], practice = i === 0; let over = false, at = null;
  d.show(practice ? 'Practice' : `Task 1 of 2, file ${i} of ${DOCS.length - 1}`, practice ? 0 : 20, 'Black out the personal data', practice ? 'Rub across the name with your finger, or tap it.' : 'Personal data is anything about a person you could identify.',
    `<div class="paper"><p class="file">${doc.file}</p>${doc.lines.map(l => `<p>${l.split(/(\[[^\]]+\])/).filter(x => x.trim()).map(x => x[0] === '[' ? `<span class="tk" data-k="1">${x.slice(1, -1)}</span>` : `<span class="tk">${x.trim()}</span>`).join(' ')}</p>`).join('')}</div>`);
  const tks = [...d.view.querySelectorAll('.tk')], left = () => tks.filter(t => t.dataset.k && !t.classList.contains('black')).length;
  const slip = text => { if (!practice) slips++; wait(text); };
  const wait = text => d.foot(text, practice ? '' : "That's everything", () => left() ? slip(`${bad('Not yet.')} Somebody could still be identified from this.`) : end());
  const mark = t => {
    if (over || t.classList.contains('black') || t.classList.contains('no')) return;
    if (t.dataset.k) { t.classList.add('black'); if (practice) end(); }
    else { t.classList.add('no'); slip(`${bad("That isn't about a person.")} Leave it in.`); d.later(1100, () => t.classList.remove('no')); }
  };
  const last = i === DOCS.length - 1;
  const end = () => { over = true; if (last) d.points(Math.max(0, 20 - slips * 4)); d.foot(doc.end, practice ? 'Open the stolen files' : last ? 'Write the report' : 'Next file', () => last ? report() : file(i + 1)); };
  // Only a rub along a phrase counts, so a finger passing over on its way elsewhere does not.
  const paper = d.view.querySelector('.paper'), hit = (x, y) => tks.find(t => { const r = t.getBoundingClientRect(); return x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 2 && y <= r.bottom + 2; });
  paper.onpointerdown = e => { try { paper.setPointerCapture(e.pointerId); } catch { /* already gone */ } at = { t: hit(e.clientX, e.clientY), x: e.clientX, far: 0 }; };
  paper.onpointermove = e => { if (!at) return; const t = hit(e.clientX, e.clientY); if (t !== at.t) { at = { t, x: e.clientX, far: 0 }; return; } at.far += Math.abs(e.clientX - at.x); at.x = e.clientX; if (t && at.far > t.offsetWidth * .4) mark(t); };
  paper.onpointerup = () => { if (at?.t && at.far < 5) mark(at.t); at = null; }; paper.onpointercancel = () => { at = null; };
  wait(practice ? 'Nothing counts yet.' : 'Agree on each one before you mark it.');
}
function report() {
  const tray = shuffle(FACTS), used = new Set(); let k = 0;
  d.show('Task 2 of 2', 20, 'Report it to the DPO', 'Choose a fact to answer each question. Leave out anything else.', `<div class="mail"><p><span>To</span><b>dpo@uel.ac.uk</b></p><dl>${REPORT.map(([id, q]) => `<div data-s="${id}"><dt>${q}</dt><dd></dd></div>`).join('')}</dl></div><div class="picks"></div>`);
  const draw = () => {
    REPORT.forEach(([id], n) => d.view.querySelector(`[data-s="${id}"]`).classList.toggle('now', n === k));
    d.view.querySelector('.picks').innerHTML = k === REPORT.length ? '' : tray.map((f, i) => used.has(i) ? '' : `<button data-i="${i}">${f[1]}</button>`).join('');
    d.view.querySelectorAll('.picks button').forEach(b => { b.onclick = () => choose(+b.dataset.i); });
  };
  const choose = i => {
    const f = tray[i], [id, q] = REPORT[k];
    if (f[0] !== id) { wrong++; return d.foot(f[0] ? `${bad('True, but')} it doesn't answer "${q}"` : `${bad('Leave that out.')} ${f[2]}`); }
    used.add(i); d.view.querySelector(`[data-s="${id}"] dd`).textContent = f[1]; k++; draw();
    if (k < REPORT.length) return d.foot(`Question ${k + 1} of ${REPORT.length}`);
    d.points(Math.max(0, 20 - wrong * 5)); d.view.scrollTop = 0;
    d.foot('Short, factual and no blame. This is a simulation, so nothing is really sent.', 'Send the report', () => decide(d, QUESTIONS.breach, finish));
  };
  draw(); d.foot(`Question 1 of ${REPORT.length}`);
}
const finish = missed => debrief({ id: 'breach', name: 'Incident 4: data breach', total: d.total(), missed, line: slips + wrong ? `Reported the breach, with ${s(slips + wrong, 'slip')} on the way.` : 'Found all the personal data and reported it without a slip.',
  points: [[!slips, slips ? `You found all the personal data, with ${s(slips, 'slip')} on the way.` : 'You found all the personal data without a slip.'], [!wrong, wrong ? `You tried ${s(wrong, 'answer')} that didn't belong in the report.` : 'Your report had exactly the facts the DPO needs.']],
  terms: [['Personal data', 'Anything about a person who can be identified. Health details are special category data and need extra protection.'], ['Data Protection Officer (DPO)', 'Makes sure UEL follows data protection law. Staff report a breach straight away, at dpo@uel.ac.uk.'], ['UK GDPR', 'The law on using personal data. If a breach puts people at risk, the regulator must be told within 72 hours.']],
  talk: 'Aisha and Leo are the two students in those files. What would you tell each of them, and how?', next, again: begin });
