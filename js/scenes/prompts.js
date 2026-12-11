const WHY = { reuse: 'They have your password from the old game breach', weak: 'They guessed your password from your Instagram', shared: 'Your password was saved on a library computer', wifi: 'They have your password from the fake Wi-Fi page', phish: 'They have your login from a message at lunch' };
const mine = f => f.leaks.length > 0;
const LOG = [
  { t: '08:52', app: 'Wi-Fi', where: 'London', dev: 'Known phone, 10.20.4.17', res: 'Success' },
  { t: '08:55', app: 'Email', where: 'London', dev: 'Known phone, 10.20.4.17', res: 'Wrong password, then success', odd: 'a typo on a known phone' },
  { t: '12:40', app: 'Moodle', where: 'London', dev: 'Known phone, mobile data', res: 'Success', odd: 'the same phone on mobile data, so the address is different' },
  { t: '14:12', app: 'Email (web)', where: 'London', dev: 'Unknown Linux device, 203.0.113.80', res: 'Password correct, MFA refused', bad: true },
  { t: '14:24', app: 'Moodle', where: 'London', dev: 'Known laptop, 10.20.9.60', res: 'Success' },
  { t: '14:31', app: 'OneDrive', where: 'Glasgow', dev: 'Unknown Windows device, 198.51.100.7', res: 'Password correct, MFA refused', bad: true },
];
const NEXT = [['pw', 'Change the password', true], ['it', 'Report it to IT', true], ['mute', 'Mute the notifications', false], ['off', 'Turn MFA off so it stops', false], ['wait', 'Wait and see if it happens again', false]];
export default {
  id: 'prompts', time: '14:30', name: 'Unexpected prompts', app: 'Authenticator', icon: 'bell',
  title: 'Somebody is trying to sign in',
  text: f => mine(f) ? `${WHY[f.leaks[0]]}. Now only your second lock is keeping them out, and your phone won't stop buzzing.`
    : "Your account is quiet. But Sam from your course reused an old password, and now Sam's phone won't stop buzzing. They hand it to you.",
  todo: ['Sign in to Moodle on the computer in front of you.', "Answer each prompt. Only approve a sign-in that's really happening here.", 'Decide what to do next, then find the attacker in the sign-in log.'],
  skipLog: 'Kept sending prompts until somebody tapped yes.',
  terms: [
    ['MFA fatigue', 'Also called push bombing. The attacker already has the password and keeps sending prompts, hoping you approve one to make them stop.'],
    ['Number matching', 'You must enter the number shown on the sign-in screen. If nobody on your side is signing in, you have no number to enter.'],
    ['Impossible travel', 'Two sign-ins too far apart for one person to travel between in the time. A strong sign of a stolen login.'],
  ],
  mount(api) {
    const own = mine(api.flags), who = own ? 'your' : "Sam's"; let score = 0, breached = false, denied = 0, real = false, answered = false, told = false, step = 0, number = ''; const pts = [];
    // While a prompt or call is up, nothing behind it can be reached.
    const cover = on => { api.view.inert = on; api.bar.inert = on; };
    const desk = () => {
      api.set(`<div><h1>Sign in to Moodle</h1><p class="ask">You're at a library computer with ${who} phone next to you.</p></div>
        <div class="pc"><p class="soft">Library computer</p>${number ? `<h2 style="margin:6px 0">Open your authenticator app and choose</h2><p class="num">${number}</p>` : '<h2 style="margin-top:6px">Moodle: please sign in</h2>'}</div><div class="say">${number ? 'Waiting for the phone.' : step < 2 ? 'The phone is buzzing. Nobody has signed in yet.' : 'The computer is free. Sign in when you are ready.'}</div>`,
        step === 2 && !number ? '<button class="btn">Sign in on the computer</button>' : '');
      const b = api.bar.querySelector('.btn'); if (b) b.onclick = () => { number = '47'; desk(); api.after(900, () => prompt(true)); };
    };
    const prompt = (isReal, tip) => {
      api.buzz();
      const box = document.createElement('div'); box.className = 'shade';
      const nums = isReal ? ['19', '47', '83'] : tip ? ['28', '62', '90'] : [['35', '71', '12'], ['54', '26', '88'], ['41', '67', '93']][Math.min(step, 2)];
      box.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="Sign-in request"><div class="from" style="display:flex;gap:10px;align-items:center"><span class="app">${api.icon('shield-check')}</span><b>Are you trying to sign in?</b></div>
        <dl class="kv"><dt>App</dt><dd>${isReal ? 'Moodle' : ['Email', 'Email', 'OneDrive', 'OneDrive'][step] || 'OneDrive'}</dd><dt>Place</dt><dd>${isReal ? 'London' : step < 2 ? 'London' : 'Glasgow'}</dd><dt>Device</dt><dd>${isReal ? 'Library computer' : 'Unknown device'}</dd></dl>
        <p>Choose the number shown on the sign-in screen.</p><div class="nums">${nums.map(n => `<button data-v="${n}">${n}</button>`).join('')}</div><button class="btn red" data-v="no">No, it's not me</button></div>`;
      api.phone.append(box); cover(true); box.querySelector('[data-v]').focus({ preventScroll: true });
      box.onclick = e => {
        const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; box.remove(); cover(false);
        if (isReal) {
          if (v === '47') { real = true; score += 25; return note(true, 'You are signed in. The number matched and it was you asking.', call); }
          return note(false, v === 'no' ? 'That was your own sign-in. Check the app, the device and the number before you refuse.' : 'Wrong number. The computer showed 47.', call);
        }
        if (v === 'no') { denied++; score += 10; step++; if (tip) return note(true, answered ? 'Refused. The "IT support" caller needed you to pick 62 to let them in.' : 'Refused. You were right not to answer, too: that caller was the attacker, with a number for you to pick.', next); return note(true, 'Refused. Nobody here was signing in.', step < 2 ? () => prompt(false) : desk); }
        breached = true; step++; note(false, tip && answered ? 'You just let the caller in. 62 was the number on their screen, not yours.' : "You guessed a number for a sign-in that wasn't yours. A lucky guess lets them in.", tip ? next : step < 2 ? () => prompt(false) : desk);
      };
    };
    const note = (ok, text, then) => { if (!ok) api.buzz(); api.set(`<div class="say ${ok ? 'ok' : 'bad'}"><h1 class="mid">${ok ? 'Good' : 'Careful'}</h1><p style="margin-top:6px">${text}</p></div>`, '<button class="btn">Continue</button>'); api.bar.firstChild.onclick = then; };
    const call = () => {
      api.buzz(); const c = document.createElement('div'); c.className = 'call'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Incoming call');
      c.innerHTML = `<p>Incoming call</p><div class="ring">${api.icon('headset')}</div><h1>IT Support</h1><p>Number withheld</p><div class="gap"></div><div class="row2"><button class="btn red" data-c="no">${api.icon('phone-off')}Decline</button><button class="btn" data-c="yes" style="background:var(--ok)">${api.icon('phone')}Answer</button></div>`;
      api.phone.append(c); cover(true);
      c.onclick = e => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        if (b.dataset.c === 'yes') { answered = true; c.querySelector('.gap').outerHTML = `<p class="said">"Hi, it's IT. We can see you're getting lots of sign-in prompts. That's a fault on our side. To clear it, choose 62 on the next one."</p><div class="gap"></div>`; c.querySelector('.row2').outerHTML = `<button class="btn alt" data-c="end">Hang up</button><button class="btn" data-c="end">OK, I'll wait for it</button>`; return; }
        c.remove(); cover(false); number = ''; step = 3; api.set('<div class="say"><h1 class="mid">The call has ended</h1><p>The phone buzzes again.</p></div>'); api.after(800, () => prompt(false, true));
      };
    };
    const next = () => {
      const sel = new Set();
      api.set(`<div><h1>What now?</h1><p class="ask">Pick the two things to do straight away.</p></div><div class="list">${NEXT.map(([k, t]) => `<button class="item" aria-pressed="false" data-k="${k}"><span>${t}</span></button>`).join('')}</div>`, '<button class="btn" disabled>Choose two</button>');
      api.view.onclick = e => {
        const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
        if (sel.has(k)) sel.delete(k); else if (sel.size < 2) sel.add(k);
        b.setAttribute('aria-pressed', sel.has(k)); const go = api.bar.firstChild; go.disabled = sel.size !== 2; go.textContent = sel.size === 2 ? 'Do these two' : 'Choose two';
      };
      api.bar.firstChild.onclick = () => {
        api.view.onclick = null; const n = ['pw', 'it'].filter(k => sel.has(k)).length; score += n * 10; told = sel.has('it');
        pts.push([n === 2, n === 2 ? 'You changed the password and told IT. The prompts prove the password is known.' : 'Prompts you did not ask for mean someone has the password. Change it and tell IT.']);
        logs();
      };
    };
    const logs = () => {
      const sel = new Set();
      api.set(`<div><h1>Find the attacker</h1><p class="ask">This is ${who} sign-in log for today. Tap the two sign-ins that ${own ? "weren't you" : "weren't Sam"}.</p></div>
        <div class="list">${LOG.map((l, i) => `<button class="item" aria-pressed="false" data-r="${i}"><span><b>${l.t} ${l.app}</b>, ${l.where}<small>${l.dev}</small><small>${l.res}</small></span></button>`).join('')}</div>`, '<button class="btn" disabled>Choose two</button>');
      api.view.onclick = e => {
        const b = e.target.closest('[data-r]'); if (!b) return; const k = +b.dataset.r;
        if (sel.has(k)) sel.delete(k); else if (sel.size < 2) sel.add(k);
        b.setAttribute('aria-pressed', sel.has(k)); const go = api.bar.firstChild; go.disabled = sel.size !== 2; go.textContent = sel.size === 2 ? 'Report these two' : 'Choose two';
      };
      api.bar.firstChild.onclick = () => {
        const hit = [...sel].filter(k => LOG[k].bad).length, odd = [...sel].map(k => LOG[k].odd).find(Boolean); score += [0, 10, 25][hit];
        pts.unshift([!breached, breached ? "You approved one of the attacker's sign-ins." : `You refused all ${denied} of the attacker's sign-ins.`], [real, real ? 'You approved the real sign-in by matching the number.' : "The real sign-in didn't go through. Refusing everything isn't the aim."]);
        pts.push([hit === 2, hit === 2 ? 'You found both attacker entries: unknown devices, and London to Glasgow in 7 minutes.' : `The attacker was at 14:12 and 14:31, on unknown devices.${odd ? ` One you picked was only ${odd}.` : ''}`]);
        api.done({ score: breached ? Math.min(45, score) : score, points: pts, head: breached ? 'They got in' : 'Still locked out',
          log: breached ? `${own ? 'They' : 'Sam\'s friend'} approved my prompt. ${told ? 'I was reading the inbox until IT closed the session.' : 'Still reading the inbox. Nobody has reported it.'}` : 'Sent prompts, then phoned pretending to be IT. Refused every time.' });
      };
    };
    desk(); api.after(1100, () => prompt(false));
  },
};
