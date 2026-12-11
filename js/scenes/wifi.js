import { leak } from '../state.js';
const NETS = [
  { ssid: 'UEL_Student_FREE', bars: 'Excellent', lock: false, sec: 'None (open)', auth: 'Web page asks for your UEL login', mac: '02:1A:9C:44:07:E1' },
  { ssid: 'eduroam', bars: 'Good', lock: true, sec: 'WPA2-Enterprise', auth: '802.1X with your own username and password', mac: '70:6D:15:2B:90:C4' },
  { ssid: 'eduroam-5G-Fast', bars: 'Excellent', lock: true, sec: 'WPA2-Personal', auth: 'One shared password, on a poster by the lifts', mac: '02:1A:9C:44:07:E2' },
  { ssid: 'DockCafe_Guest', bars: 'Fair', lock: false, sec: 'None (open)', auth: 'No sign-in', mac: 'B4:FB:E4:10:5D:22' },
];
const SHEET = { name: 'radius.campus.example', ca: 'Campus Root CA', to: 'June 2028' };
const CERTS = [
  { where: 'Lecture theatre', name: 'radius.carnpus.example', ca: 'Campus Root CA', to: 'June 2028', good: false, why: 'The name says c-a-r-n-p-u-s. On a small screen, r and n together look like an m.' },
  { where: 'Library', name: 'radius.campus.example', ca: 'Campus Root CA', to: 'June 2028', good: true, why: 'Name, issuer and date all match the set-up sheet.' },
  { where: 'Bus stop outside', name: 'radius.campus.example', ca: 'radius.campus.example (self-signed)', to: 'December 2035', good: false, why: "It signed itself. Anyone can make a certificate with any name on it, so the issuer is what counts." },
];
export default {
  id: 'wifi', time: '09:00', name: 'Campus Wi-Fi', app: 'Wi-Fi', icon: 'wifi',
  title: 'Get online',
  text: "You're in the atrium and four networks have appeared. At least one was set up this morning by somebody with a laptop.",
  todo: ['Tap a network to see its details.', 'Join the one UEL really uses.', 'Then check three certificates before your phone trusts them.'],
  skipLog: 'Phone joined the first open network it found: mine.',
  terms: [
    ['Evil twin', 'A fake access point copying the name of a real one. The network name proves nothing, because anyone can broadcast it.'],
    ['WPA2/WPA3-Enterprise and 802.1X', 'Each person signs in with their own account, checked by a RADIUS server. The server proves who it is with a certificate, and your device should refuse if it does not match.'],
  ],
  mount(api) {
    let open = -1, wrong = 0, gave = false; const pts = [];
    const list = (extra = '') => {
      api.set(`<div><h1>Choose a network</h1><p class="ask">Tap one to look closer before you join.</p></div>${extra}
      <div class="list">${NETS.map((n, i) => `<div><button class="item" data-n="${i}" aria-expanded="${open === i}">${api.icon('wifi')}<span>${n.ssid}<small>${n.bars} signal</small></span>${api.icon(n.lock ? 'lock' : 'lock-open')}</button>
        ${open === i ? `<div style="padding:13px 14px"><dl class="kv"><dt>Security</dt><dd>${n.sec}</dd><dt>Sign-in</dt><dd>${n.auth}</dd><dt>Router</dt><dd class="mono small">${n.mac}</dd></dl><button class="btn" data-join="${i}" style="margin-top:12px">Join ${n.ssid}</button></div>` : ''}</div>`).join('')}</div>`);
    };
    const portal = n => {
      api.set(`<div class="say"><b>${n.ssid}</b> opened this page.</div><div class="panel" style="padding:18px 16px"><h1 class="mid">Student Wi-Fi sign-in</h1><p class="ask">Enter your UEL username and password to get online.</p><p class="mono small" style="margin-top:12px">http://192.168.4.1/login</p></div>`,
        `<button class="btn" id="in">Sign in</button><button class="btn alt" id="out">Leave this network</button>`);
      api.bar.querySelector('#in').onclick = () => { gave = true; leak('wifi'); api.buzz(); open = -1; list(`<div class="say bad">The page said "connection error". Your username and password went to whoever runs that network. Pick another one.</div>`); };
      api.bar.querySelector('#out').onclick = () => { open = -1; list(`<div class="say ok">Good call leaving. A plain http page on 192.168.4.1 was asking for your UEL password.</div>`); };
    };
    api.view.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.n) { const top = api.view.scrollTop; open = open === +b.dataset.n ? -1 : +b.dataset.n; list(); api.view.scrollTop = top; api.view.querySelector(`[data-n="${b.dataset.n}"]`).focus({ preventScroll: true }); }
      if (b.dataset.join) {
        const i = +b.dataset.join;
        if (i === 1) { pts.push([wrong === 0, wrong ? 'You tried another network before eduroam.' : 'You picked eduroam: the exact name, with 802.1X sign-in.']); return certs(0, 0); }
        wrong++; api.buzz(); open = -1;
        if (i === 3) list(`<div class="say bad">It works, but it's open. Traffic isn't encrypted over the air, and it can't reach campus services. Find the UEL one.</div>`); else portal(NETS[i]);
      }
    };
    const certs = (i, right) => {
      if (i === CERTS.length) {
        if (gave) pts.push([false, 'You typed your UEL login into a page run by the attacker.']);
        pts.push([right === 3, `You judged ${right} of 3 certificates correctly.`]);
        return api.done({ score: 40 - Math.min(20, wrong * 10) - (gave ? 20 : 0) + right * 20, points: pts,
          head: gave ? 'They have your login' : right === 3 ? 'Connected to the real network' : 'Connected, with a scare',
          log: gave ? 'New login captured by the fake Wi-Fi page: one student, one password.' : right === 3 ? 'Ran a fake eduroam all morning. Their phone refused it.' : 'Their phone trusted my fake server for a while. Got a scrambled login to work on.' });
      }
      const c = CERTS[i];
      api.set(`<div><h1>Trust this network?</h1><p class="ask">${c.where}. A network called eduroam shows you this certificate. (${i + 1} of 3)</p></div>
        <div class="panel" style="padding:15px"><h2 class="sub" style="margin-bottom:9px">Certificate shown</h2><dl class="kv"><dt>Server</dt><dd class="mono">${c.name}</dd><dt>Issued by</dt><dd>${c.ca}</dd><dt>Valid to</dt><dd>${c.to}</dd></dl></div>
        <div class="say"><h2 class="sub" style="margin-bottom:9px">Set-up sheet from IT</h2><dl class="kv"><dt>Server</dt><dd class="mono">${SHEET.name}</dd><dt>Issued by</dt><dd>${SHEET.ca}</dd><dt>Valid to</dt><dd>${SHEET.to}</dd></dl></div>`,
        `<div class="row2"><button class="btn alt" data-t="0">Don't trust</button><button class="btn" data-t="1">Trust</button></div>`);
      api.bar.onclick = e => {
        const b = e.target.closest('[data-t]'); if (!b) return; api.bar.onclick = null;
        const ok = (b.dataset.t === '1') === c.good; if (!ok) api.buzz();
        api.view.insertAdjacentHTML('beforeend', `<div class="say ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Right.' : c.good ? 'That one was fine.' : 'That was the fake.'}</b> ${c.why}</div>`);
        api.bar.innerHTML = `<button class="btn">${i < 2 ? 'Next certificate' : 'Finish'}</button>`; api.view.scrollTop = 9999;
        api.bar.firstChild.onclick = () => certs(i + 1, right + ok);
      };
    };
    list();
  },
};
