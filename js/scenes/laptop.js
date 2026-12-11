import { ACTIONS, DEADLINE, THIEF, runIncident } from '../logic.js';
const A = {
  locate: ['map-pin', 'Find it on the map', 'See where it is'],
  lock: ['lock', 'Lock it remotely', 'Locks the screen over the internet'],
  signout: ['log-out', 'Change password and sign out everywhere', 'Ends every open session'],
  report: ['headset', 'Report it to IT and campus security', 'They can block the laptop and check CCTV'],
  wipe: ['eraser', 'Wipe it remotely', 'Erases the drive for good'],
  search: ['footprints', 'Walk round looking for it', 'Check every floor'],
  post: ['share-2', 'Post about it in the group chat', 'Somebody might have seen it'],
};
const clock = m => `16:${String(m).padStart(2, '0')}`;
export default {
  id: 'laptop', time: '16:00', name: 'The missing laptop', app: 'You', icon: 'triangle-alert',
  title: 'Your laptop has gone',
  text: f => `You left it on a library desk for five minutes. You have your phone and about 20 minutes before the thief is out of reach. ${f.device.findmy ? 'Find My Device is on, thanks to this morning.' : "You never turned on Find My Device this morning, so you can't reach it remotely."}`,
  todo: ['Choose what to do first. Every action uses up minutes.', 'The thief keeps going while you act, so the order matters.', "When you've done enough, stop the clock."],
  skipLog: 'Picked up an unattended laptop in the library. Nobody came looking.',
  terms: [
    ['Incident response', 'Detect, contain, remove the threat, recover, then learn from it. Containing it comes before finding out who did it.'],
    ['Data at rest', 'Data sitting on a drive. Full-disk encryption protects it, so a stolen laptop is a lost laptop and not a data breach.'],
    ['Remote wipe', 'Erases a lost device over the internet. It only works if it was set up beforehand and the device comes online.'],
  ],
  mount(api) {
    const d = api.flags.device, order = [];
    const draw = () => {
      const r = runIncident(order, d), t = r.time, ev = [[0, 'You notice the laptop is missing.']];
      for (const k of order) if (r.at[k] !== undefined) ev.push([r.at[k], {
        locate: 'The map shows it moving towards the station.', lock: 'Screen locked.', signout: 'Password changed. Every session is signed out.', report: 'IT and security have the details and are acting on them.',
        wipe: d.backup ? 'Laptop wiped. Your work is still in OneDrive.' : 'Laptop wiped, along with the only copy of your coursework.', search: 'Nothing on any floor. That took 8 minutes.', post: 'Twelve sad faces. Nobody saw anything.' }[k]]);
      const locked = r.at.lock !== undefined && r.at.lock <= THIEF.open, wiped = r.at.wipe;
      if (t >= THIEF.open) ev.push([THIEF.open, wiped <= THIEF.open ? 'The thief opens a blank laptop.' : locked ? 'The thief opens the lid and finds it locked.' : 'The thief opens the lid. You were still signed in.', 1]);
      if (t >= THIEF.mail && !r.account) ev.push([THIEF.mail, 'The thief starts reading your email.', 1]);
      if (t >= THIEF.copy && !r.files) ev.push([THIEF.copy, 'The thief copies your files off the laptop.', 1]);
      ev.sort((a, b) => a[0] - b[0]);
      const can = k => r.at[k] === undefined && !(ACTIONS[k].needs && !d[ACTIONS[k].needs]) && t + ACTIONS[k].mins <= DEADLINE;
      api.set(`<div><h1>${clock(t)}. What next?</h1><div class="track" role="img" aria-label="${t} of ${DEADLINE} minutes used"><i style="width:${t / DEADLINE * 100}%"></i></div><p class="small soft">${DEADLINE - t} minutes left</p></div>
        <ul class="feed" aria-live="polite">${ev.map(([m, x, th]) => `<li class="${th ? 'thief' : ''}"><time>${clock(m)}</time><span>${x}</span></li>`).join('')}</ul>
        <div class="list">${Object.keys(A).filter(k => r.at[k] === undefined).map(k => `<button class="item" data-a="${k}" ${can(k) ? '' : 'disabled style="opacity:.55"'}>${api.icon(A[k][0])}<span>${A[k][1]}<small>${ACTIONS[k].needs && !d[ACTIONS[k].needs] ? 'Needs Find My Device, which is off' : A[k][2]}</small></span><b>${ACTIONS[k].mins} min</b></button>`).join('')}</div>`,
        `<button class="btn ${order.length < 2 ? 'alt' : ''}" ${order.length ? '' : 'disabled'}>${order.length ? "I've done enough" : 'Choose your first action'}</button>`);
      api.view.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; order.push(b.dataset.a); draw(); };
      api.bar.firstChild.onclick = () => {
        const x = runIncident(order, d);
        api.done({ score: x.score, head: x.score >= 85 ? 'You lost a laptop and nothing else' : x.files || x.account ? 'It could have been worse' : 'They got more than a laptop',
          points: [
            [x.account, x.account ? 'Your account is safe. You cut it off before the thief reached your email.' : 'The thief got into your email. Signing out everywhere by 16:10 would have stopped it.'],
            [x.files, x.files ? (x.at.wipe <= THIEF.copy ? `You wiped the laptop before the files were copied.${d.encrypt ? '' : ' Without encryption, that was your only option.'}` : 'Your files are unreadable: the drive is encrypted and you locked the laptop before anyone opened it.')
              : d.encrypt ? "Your files were copied. Encryption only protects a laptop that's locked or off, and yours was open and signed in." : "Your files were copied. The drive wasn't encrypted, and locking the screen doesn't protect it."],
            [x.reported, x.reported ? 'You reported it. IT can block the laptop and check for other damage.' : "You didn't report it. Always tell IT, even if you feel silly. They can only help if they know."],
            [x.work, x.work ? 'Your coursework is safe in OneDrive.' : "Your coursework only existed on that laptop, because backup was off."],
          ],
          log: x.account && x.files ? 'Stole a laptop. No account, no files. Selling it for parts.' : `Stole a laptop. Got ${[!x.account && 'their email', !x.files && 'every file on it'].filter(Boolean).join(' and ')}.` });
      };
    };
    draw();
  },
};
