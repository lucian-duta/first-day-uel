import { CHECKS, deviceFails, deviceScore, startDevice } from '../logic.js';
const INFO = {
  update: ['refresh-cw', 'Install system update', 'Security patch, waiting for 5 weeks', 'Old software keeps holes that attackers already know about.'],
  lock: ['fingerprint', 'Screen lock', '6-digit PIN and fingerprint', 'Without a lock, whoever picks up your phone has your email and your MFA app.'],
  torch: ['flashlight', 'SuperBright Torch', 'Allowed to use: contacts, texts, microphone', "A torch doesn't need your texts. Keep permissions to what the app needs."],
  apk: ['music', 'FreeTunes Premium (cracked)', 'Installed from a website, not the app store', 'Sideloaded apps skip the store checks. Cracked ones are a common way to spread malware.'],
  auth: ['shield-check', 'Authenticator', 'Allowed to use: camera, notifications', 'It needs the camera to scan the set-up QR code. Without this app you are locked out.'],
  encrypt: ['hard-drive', 'Full-disk encryption', 'Scrambles the drive when the laptop is off', 'Without it, a thief can take the drive out and read everything, whatever your password is.'],
  findmy: ['map-pin', 'Find My Device', 'Locate, lock or wipe it from far away', "You can't turn it on after the laptop has gone."],
  backup: ['save', 'Back up to OneDrive', 'Coursework copied as you save', 'If the laptop dies or gets wiped, the work is still there.'],
  firewall: ['flame', 'Firewall', 'Blocks unexpected incoming connections', 'On shared Wi-Fi, other devices can try to connect to yours.'],
  av: ['shield-check', 'Antivirus', 'Up to date, scanned this morning', 'It was already doing its job.'],
};
export default {
  id: 'devices', time: '11:30', name: 'Your own devices', app: 'Device check', icon: 'laptop',
  title: 'Is your kit safe enough?',
  text: "You're using your own phone and laptop for uni work. That's called BYOD, and it means their security is your job. What you set here stays set all day.",
  todo: ['Look through the phone and the laptop.', 'Switch on what protects you. Switch off the apps that put you at risk.', "Run the check. You can fix things and run it once more."],
  skipLog: 'Their laptop has no encryption and no tracking. Noted for later.',
  terms: [
    ['BYOD', 'Bring your own device. The organisation saves money but loses control, so it sets rules such as encryption, a screen lock and updates.'],
    ['Hardening', 'Reducing the ways in: patch, remove what you do not need, turn on protection, and give each app the least permission it needs.'],
  ],
  mount(api) {
    const d = api.flags.device = startDevice(); let tab = 'phone', runs = 0, seen = new Set(['phone']);
    const draw = () => {
      const fails = runs ? deviceFails(d) : [];
      api.set(`<div><h1>Get ready for uni work</h1><p class="ask">Two devices, ten settings. Some are already right.</p></div>
        <div class="tabs" role="tablist">${[['phone', 'smartphone', 'Phone'], ['laptop', 'laptop', 'Laptop']].map(([k, i, n]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}">${api.icon(i)}${n}</button>`).join('')}</div>
        ${runs ? `<div class="say bad"><b>${fails.length} setting${fails.length === 1 ? ' needs' : 's need'} attention.</b> ${['phone', 'laptop'].map(k => `${fails.filter(id => CHECKS.find(c => c.id === id).dev === k).length} on the ${k}`).join(', ')}. Fix what you can, then finish.</div>` : ''}
        <div class="list">${CHECKS.filter(c => c.dev === tab).map(c => `<button class="item ${fails.includes(c.id) ? 'wrong' : ''}" role="switch" aria-checked="${d[c.id]}" data-c="${c.id}">${api.icon(INFO[c.id][0])}<span>${INFO[c.id][1]}<small>${INFO[c.id][2]}</small></span><i class="sw"></i></button>`).join('')}</div>`,
        seen.size < 2 ? '<button class="btn" data-tab="laptop">Now the laptop</button>' : `<button class="btn" id="run">${runs ? 'Finish' : 'Run the check'}</button>`);
    };
    const tabTo = t => { tab = t; seen.add(t); draw(); };
    api.view.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) tabTo(b.dataset.tab);
      else { const id = b.dataset.c; d[id] = !d[id]; b.setAttribute('aria-checked', d[id]); b.classList.remove('wrong'); api.save(); }
    };
    api.bar.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) return tabTo(b.dataset.tab);
      runs++; const fails = deviceFails(d);
      if (fails.length && runs === 1) { api.buzz(); tab = CHECKS.find(c => c.id === fails[0]).dev; return draw(); }
      const ok = CHECKS.filter(c => !fails.includes(c.id) && c.start !== c.good);
      api.done({ score: deviceScore(d, runs), head: fails.length ? 'Some gaps left' : 'Both devices are ready',
        points: [...fails.map(id => [false, `<b>${INFO[id][1]}.</b> ${INFO[id][3]}`]), ...ok.slice(0, fails.length ? 3 : 5).map(c => [true, `<b>${INFO[c.id][1]}.</b> ${INFO[c.id][3]}`])],
        log: !d.encrypt ? "Scanned their laptop on the Wi-Fi. The drive isn't encrypted. Noted for later." : fails.length ? `Found ${fails.length} weak setting${fails.length === 1 ? '' : 's'} on their devices.` : 'Scanned their devices. Patched, locked, encrypted. Moving on.' });
    };
    draw();
  },
};
