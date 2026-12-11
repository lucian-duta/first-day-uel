// Pure game rules: no DOM here, so the tests can run them directly.

/* ---------- 08:30 passphrase ---------- */
// How many guesses each kind of piece costs an attacker.
// word: one of 7,776 (a standard diceware list). personal: in the first few hundred things tried.
export const PIECES = { word: 7776, personal: 200, digit: 10, symbol: 30 };
export const GUESSES_PER_SEC = 1e6; // leaked database, slow hash, one cracking rig
const YEAR = 31557600;

export function crackSeconds(pieces) {
  if (!pieces.length) return 0;
  if (pieces.some(p => p.kind === 'reused')) return 0;
  const seen = new Set();
  let guesses = 1;
  for (const p of pieces) { guesses *= seen.has(p.text) ? 2 : PIECES[p.kind]; seen.add(p.text); }
  return guesses / 2 / GUESSES_PER_SEC;
}
export function humanTime(s) {
  if (s < 1) return 'instantly';
  const steps = [[60, 1, 'second'], [3600, 60, 'minute'], [86400, 3600, 'hour'], [YEAR, 86400, 'day'], [YEAR * 1000, YEAR, 'year']];
  for (const [max, div, name] of steps) if (s < max) { const n = Math.max(1, Math.round(s / div)); return `${n} ${name}${n === 1 ? '' : 's'}`; }
  const y = s / YEAR;
  if (y < 1e6) return `${Math.round(y / 1000).toLocaleString('en-GB')} thousand years`;
  return 'millions of years';
}
export const passStrength = s => s < 3600 ? 0 : s < 30 * 86400 ? 1 : s < YEAR ? 2 : 3;

/* ---------- 10:00 authenticator codes: real TOTP (RFC 6238, HMAC-SHA1) ----------
   Written in plain JS because browsers hide crypto.subtle on http:// addresses. */
export function sha1(bytes) {
  const l = bytes.length, n = (((l + 8) >> 6) + 1) * 16, w = new Uint32Array(n);
  for (let i = 0; i < l; i++) w[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
  w[l >> 2] |= 0x80 << (24 - (l % 4) * 8);
  w[n - 1] = l * 8;
  const rot = (x, b) => (x << b) | (x >>> (32 - b));
  let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  for (let o = 0; o < n; o += 16) {
    const x = new Uint32Array(80);
    for (let i = 0; i < 80; i++) x[i] = i < 16 ? w[o + i] : rot(x[i - 3] ^ x[i - 8] ^ x[i - 14] ^ x[i - 16], 1);
    let [a, b, c, d, e] = h;
    for (let i = 0; i < 80; i++) {
      const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1]
        : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
      const t = (rot(a, 5) + f + e + k + x[i]) | 0;
      e = d; d = c; c = rot(b, 30); b = a; a = t;
    }
    h = [h[0] + a | 0, h[1] + b | 0, h[2] + c | 0, h[3] + d | 0, h[4] + e | 0];
  }
  return Uint8Array.from(h.flatMap(v => [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]));
}
export function hmacSha1(key, msg) {
  const k = new Uint8Array(64); k.set(key.length > 64 ? sha1(key) : key);
  return sha1([...k.map(b => b ^ 0x5c), ...sha1([...k.map(b => b ^ 0x36), ...msg])]);
}
export function totp(secret, ms = Date.now(), digits = 6) {
  const key = [...secret].map(c => c.charCodeAt(0));
  let t = Math.floor(ms / 30000); const msg = new Array(8).fill(0);
  for (let i = 7; i >= 0; i--) { msg[i] = t % 256; t = Math.floor(t / 256); }
  const h = hmacSha1(Uint8Array.from(key), msg), o = h[19] & 15;
  const n = ((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 10 ** digits;
  return String(n).padStart(digits, '0');
}

/* ---------- 11:30 device check ---------- */
// good: the state IT would want. start: how it arrives.
export const CHECKS = [
  { id: 'update', dev: 'phone', good: true, start: false },
  { id: 'lock', dev: 'phone', good: true, start: false },
  { id: 'torch', dev: 'phone', good: false, start: true },
  { id: 'apk', dev: 'phone', good: false, start: true },
  { id: 'auth', dev: 'phone', good: true, start: true },
  { id: 'encrypt', dev: 'laptop', good: true, start: false },
  { id: 'findmy', dev: 'laptop', good: true, start: false },
  { id: 'backup', dev: 'laptop', good: true, start: false },
  { id: 'firewall', dev: 'laptop', good: true, start: false },
  { id: 'av', dev: 'laptop', good: true, start: true },
];
export const startDevice = () => Object.fromEntries(CHECKS.map(c => [c.id, c.start]));
export const deviceFails = d => CHECKS.filter(c => d[c.id] !== c.good).map(c => c.id);
export const deviceScore = (d, checksUsed = 1) => Math.max(0, Math.round(100 * (1 - deviceFails(d).length / CHECKS.length)) - 5 * Math.max(0, checksUsed - 1));

/* ---------- 16:00 the stolen laptop ---------- */
export const DEADLINE = 20;
export const THIEF = { open: 6, mail: 10, copy: 14 };
export const ACTIONS = {
  locate: { mins: 2, needs: 'findmy' },
  lock: { mins: 2, needs: 'findmy' },
  signout: { mins: 3 },
  report: { mins: 3 },
  wipe: { mins: 3, needs: 'findmy' },
  search: { mins: 8 },
  post: { mins: 4 },
};
// Works out what the thief got, from the order the actions were taken in.
export function runIncident(order, device) {
  let t = 0; const at = {};
  for (const id of order) {
    const a = ACTIONS[id];
    if (at[id] !== undefined || (a.needs && !device[a.needs]) || t + a.mins > DEADLINE) continue;
    t += a.mins; at[id] = t;
  }
  const by = (id, limit) => at[id] !== undefined && at[id] <= limit;
  const account = by('signout', THIEF.mail) || by('lock', THIEF.open) || by('wipe', THIEF.mail);
  // Encryption only protects a laptop that is locked or off, and a locked screen
  // does not protect an unencrypted drive, which can be read in another computer.
  const files = (device.encrypt && by('lock', THIEF.open)) || by('wipe', THIEF.copy);
  const reported = at.report !== undefined;
  const work = device.backup;
  const score = (account ? 35 : 0) + (files ? 30 : 0) + (reported ? 20 : 0) + (work ? 15 : 0);
  return { at, time: t, account, files, reported, work, score };
}
