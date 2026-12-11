import { phone, icon, card, page, state, save, reset } from './shell.js';
import passwords from './passwords.js';
import signins from './signins.js';
import network from './network.js';
import breach from './breach.js';
const INCIDENTS = [['passwords', 'Password audit', passwords], ['signins', 'Account under attack', signins], ['network', 'Campus network', network], ['breach', 'Data breach', breach]];
// The measures from the session's slides, next to what the pair did about each.
const MEASURES = [['Strong passwords', 'Technical', 'passwords'], ['Multi-factor authentication', 'Technical', 'signins'], ['Firewalls and segmentation', 'Technical', 'network'], ['UK GDPR and breach reporting', 'Organisational', 'breach']];
const welcome = () => card({ time: '08:55', hour: 8.5, app: 'UEL Cyber Security', ic: 'mail', title: "Congratulations, you've got the job",
  body: `<p>It's your first day on the university's cyber security team. Four incidents are waiting, and thousands of people are relying on you.</p><p style="margin-top:8px"><b>Working in a pair?</b> Share one phone, and agree before you answer. Most of the points are for good decisions.</p>`, button: 'Start your shift', then: () => go(0) });
function go(i) { state.at = i; save(); if (i < 0) return welcome(); if (i >= INCIDENTS.length) return report(); INCIDENTS[i][2](() => go(i + 1)); }
function report() {
  const r = id => state.results[id] || { score: 0, right: 0, missed: [] }, sum = f => INCIDENTS.reduce((t, [id]) => t + f(r(id)), 0), n = sum(x => x.score), right = sum(x => x.right);
  const missed = INCIDENTS.flatMap(([id]) => r(id).missed), head = n >= 340 ? 'Outstanding first day' : n >= 260 ? 'A strong first day' : n >= 160 ? 'You held it together' : 'A day to learn from';
  const tint = v => v >= 70 ? 'var(--ok)' : v >= 40 ? 'var(--sun)' : 'var(--bad)';
  page(`<main class="view" tabindex="0" style="padding-top:calc(24px + env(safe-area-inset-top))">
    <div><p class="soft">17:00, end of your shift</p><h1 tabindex="-1">${head}</h1><p class="big" style="margin-top:12px">${n}<small> / 400</small></p><p class="soft">${right} of 12 decisions right</p></div>
    <div class="list">${INCIDENTS.map(([id, t]) => `<div class="barrow"><span>${t}</span><span>${r(id).score}</span><div class="meter"><i style="transform:scaleX(${r(id).score / 100});background:${tint(r(id).score)}"></i></div></div>`).join('')}</div>
    ${missed.length ? `<div><h2 style="margin:20px 0 11px">Decisions to go over</h2>${missed.map(m => `<div class="term"><h3>${m.q}</h3><p><b>${m.right}.</b> ${m.why}</p></div>`).join('')}</div>` : ''}
    <div><h2 style="margin:20px 0 11px">The measures you used</h2><div class="list">${MEASURES.map(([t, k, id]) => `<div class="measure"><b>${t}</b><span class="tag">${k}</span><small>${r(id).line || 'Not played'}</small></div>`).join('')}</div></div>
    <div class="say"><h2 class="sub">Talk about it</h2><ol class="todo" style="margin-bottom:0"><li><span>Which mistake today would have hurt real people the most?</span></li><li><span>If a university could only afford one of these measures, which should it keep?</span></li></ol></div>
    <p class="small soft">This is a training simulation. The people, files, figures and attacks are made up. Mandatory MFA, the data protection policy and reporting to the DPO are real UEL rules. The monitoring and firewall screens are invented, and don't show what UEL really uses.</p>
  </main><footer class="bar"><button class="btn alt" id="again">Start a new shift</button></footer>`);
  const b = phone.querySelector('#again'); let sure = false; b.onclick = () => { if (sure) { reset(); go(-1); } else { sure = true; b.textContent = 'Tap again to clear your results'; } };
}
// Adding #1 to #4 to the address jumps to that incident, and #5 to the final report.
const jump = /^#([1-5])/.exec(location.hash); go(jump ? +jump[1] - 1 : state.at);
