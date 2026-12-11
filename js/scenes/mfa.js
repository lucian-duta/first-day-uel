import { totp } from '../logic.js';
const CARDS = [['A password', 'hash', 'know'], ['Your fingerprint', 'fingerprint', 'are'], ['Codes from an app on your phone', 'smartphone', 'have'], ['The PIN for a bank card', 'lock', 'know'], ['A USB security key', 'key-round', 'have'], ['Your face', 'scan-face', 'are']];
const FACT = [['know', 'Something you know'], ['have', 'Something you have'], ['are', 'Something you are']];
const LOGINS = [['Password, then a PIN', false, 'Both are things you know, so one good phishing page gets both.'], ['Password, then a code from your phone', true, 'Know plus have. Stealing the password is no longer enough.'], ['Password, then a secret question', false, 'Both are things you know. Your first pet is on Instagram anyway.']];
const METHODS = [['app', 'Authenticator app', 'Makes codes on the phone itself, works offline', 30], ['sms', 'Text message', 'A code sent to your number', 15], ['email', 'Code to my UEL email', 'Arrives in your student inbox', 0]];
const ACCTS = [['Dock Games', 'bella_gooner'], ['UEL', 'u2612345@uel.ac.uk'], ['Photo backup', 'personal']];
export default {
  id: 'mfa', time: '10:00', name: 'Setting up MFA', app: 'IT induction', icon: 'shield-check',
  title: 'Add a second lock',
  text: "A password can be stolen without you knowing. UEL accounts use multi-factor authentication, so it's time to set yours up.",
  todo: ['Sort six items into the three types of factor.', 'Spot the login that really is multi-factor, and pick your method.', 'Enter a live code before it runs out.'],
  skipLog: 'MFA not set up. A password is all I need.',
  terms: [
    ['Authentication factors', 'Something you know, something you have, something you are. Multi-factor means at least two different types, not two of the same.'],
    ['TOTP', 'Time-based one-time password. Your phone and the server share a secret, and both hash it with the current time. Every 30 seconds you get a new code, with no signal needed.'],
    ['Phishing-resistant MFA', 'Security keys and passkeys check the website address before they answer, so a fake page gets nothing. App codes can still be typed into a fake page.'],
  ],
  mount(api) {
    let right = 0, method = null, login = false, tries = 0; const missed = [];
    const sort = i => {
      if (i === CARDS.length) return pick();
      const [t, ic, f] = CARDS[i];
      api.set(`<div><h1>Which factor is it?</h1><p class="ask">${i + 1} of ${CARDS.length}</p></div>
        <div class="panel" style="padding:30px 16px;display:grid;justify-items:center;gap:14px;text-align:center"><span class="app" style="width:64px;height:64px;border-radius:18px">${api.icon(ic, 'xl')}</span><h2>${t}</h2></div>`,
        FACT.map(([k, n]) => `<button class="btn alt" data-f="${k}">${n}</button>`).join(''));
      api.bar.onclick = e => {
        const b = e.target.closest('[data-f]'); if (!b) return; api.bar.onclick = null;
        const ok = b.dataset.f === f; if (ok) right++; else { missed.push(t); api.buzz(); }
        api.view.insertAdjacentHTML('beforeend', `<div class="say ${ok ? 'ok' : 'bad'}">${ok ? 'Right.' : `No, it's ${FACT.find(x => x[0] === f)[1].toLowerCase()}.`}</div>`); api.view.scrollTop = 9999;
        api.bar.querySelectorAll('button').forEach(x => { x.disabled = true; }); api.after(ok ? 650 : 1500, () => sort(i + 1));
      };
    };
    const pick = () => {
      api.bar.onclick = null;
      api.set(`<div><h1>Which of these is MFA?</h1><p class="ask">Only one uses two different types of factor.</p></div><div class="list">${LOGINS.map((l, i) => `<button class="item" data-l="${i}"><span>${l[0]}</span></button>`).join('')}</div>`);
      api.view.onclick = e => {
        const b = e.target.closest('[data-l]'); if (!b) return; api.view.onclick = null;
        const l = LOGINS[b.dataset.l]; login = l[1]; b.classList.add(login ? 'right' : 'wrong'); if (!login) api.buzz();
        api.view.insertAdjacentHTML('beforeend', `<div class="say ${login ? 'ok' : 'bad'}">${l[2]}${login ? '' : ' The answer was the password and the phone code.'}</div>`);
        api.bar.innerHTML = '<button class="btn">Choose my method</button>'; api.bar.firstChild.onclick = choose;
      };
    };
    const choose = () => {
      api.set(`<div><h1>How do you want your codes?</h1><p class="ask">You'll use this every time you sign in somewhere new.</p></div><div class="list">${METHODS.map(m => `<button class="item" data-m="${m[0]}"><span>${m[1]}<small>${m[2]}</small></span>${api.icon('chevron-right')}</button>`).join('')}</div>`);
      api.view.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; api.view.onclick = null; method = METHODS.find(m => m[0] === b.dataset.m); method[0] === 'app' ? code() : api.set(
        `<h1>${method[0] === 'sms' ? 'That works, but there is better' : "That one can't work"}</h1><p>${method[0] === 'sms' ? 'Text messages are far better than nothing. But criminals can talk a phone shop into moving your number to their SIM. UEL recommends the app, so IT helps you switch.' : "You'd need the code to open the inbox that the code is sent to. And if somebody's already in your email, they get it too. IT helps you set up the app."}</p>`,
        '<button class="btn">Set up the app</button>'); if (method[0] !== 'app') api.bar.firstChild.onclick = code; };
    };
    const code = () => {
      const salt = Math.random().toString(36).slice(2), keys = ACCTS.map(a => a[0] + salt); let typed = '';
      api.set(`<div><h1>Type the code for UEL</h1><div class="msgs" aria-live="polite"><p class="ask">These are real time-based codes. They change every 30 seconds.</p></div></div>
        <div class="clockbar"><span class="s"></span><div class="meter"><i></i></div></div>
        <div class="list codes">${ACCTS.map(a => `<div class="item"><span>${a[0]}<small>${a[1]}</small></span><code></code></div>`).join('')}</div>
`,
        `<div class="code-in" role="group" aria-label="Code entered">${'<i></i>'.repeat(6)}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map(k => k === '' ? '<span></span>' : `<button data-d="${k}" ${k === 'del' ? `aria-label="Delete">${api.icon('delete')}` : `>${k}`}</button>`).join('')}</div>`);
      const tick = () => {
        const left = 30 - Math.floor(Date.now() / 1000) % 30;
        api.view.querySelector('.s').textContent = `${left}s`; api.view.querySelector('.clockbar i').style.transform = `scaleX(${left / 30})`; api.view.querySelector('.clockbar').classList.toggle('low', left <= 5);
        api.view.querySelectorAll('code').forEach((c, i) => { const v = totp(keys[i]).replace(/(...)/, '$1 '); if (c.textContent !== v) c.textContent = v; });
      };
      const draw = () => api.bar.querySelectorAll('.code-in i').forEach((x, i) => { x.textContent = typed[i] || ''; x.classList.toggle('on', i === typed.length); });
      tick(); draw(); const stop = api.every(250, tick);
      api.bar.onclick = e => {
        const b = e.target.closest('[data-d]'); if (!b) return;
        typed = b.dataset.d === 'del' ? typed.slice(0, -1) : (typed + b.dataset.d).slice(0, 6); draw();
        if (typed.length < 6) return;
        // like a real server, accept the code from the last window too
        if ([totp(keys[1]), totp(keys[1], Date.now() - 30000)].includes(typed)) {
          stop(); api.bar.onclick = null; api.flags.mfa = method[0]; api.save();
          return api.done({ score: right * 6 + (login ? 14 : 0) + method[3] + Math.max(0, 20 - tries * 5), head: 'Your account has two locks',
            points: [[right === 6, right === 6 ? 'You sorted all six factors correctly.' : `You sorted ${right} of 6 factors. Check again: ${missed.join(', ').toLowerCase()}.`], [login, 'A password and a PIN is two steps but only one factor.'],
              [method[0] === 'app', method[0] === 'app' ? "You chose the app. UEL recommends it, and it works with no signal." : method[0] === 'sms' ? 'Text codes can be stolen by SIM swapping. The app is safer.' : 'Never send codes to the account they protect.'], [tries === 0, tries ? `It took ${tries + 1} tries to enter the code.` : 'You got the live code in first time.']],
            log: 'MFA switched on. Even with the password, I now need their phone as well.' });
        }
        tries++; api.buzz(); const other = keys.some((k, i) => i !== 1 && totp(k) === typed);
        api.view.querySelector('.msgs').innerHTML = `<div class="say bad" style="margin-top:8px">${other ? "That's the code for a different account." : 'Wrong or expired code.'} Use the one next to UEL.</div>`; typed = ''; draw(); api.view.scrollTop = 0;
      };
    };
    sort(0);
  },
};
