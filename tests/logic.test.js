import test from 'node:test';
import assert from 'node:assert/strict';
import { sha1, totp, crackSeconds, humanTime, passStrength, startDevice, deviceFails, deviceScore, runIncident, CHECKS } from '../js/logic.js';

const hex = b => Buffer.from(b).toString('hex');
const bytes = s => Uint8Array.from(Buffer.from(s));
const w = (...t) => t.map(text => ({ text, kind: 'word' }));

test('SHA-1 matches published vectors', () => {
  assert.equal(hex(sha1(bytes(''))), 'da39a3ee5e6b4b0d3255bfef95601890afd80709');
  assert.equal(hex(sha1(bytes('abc'))), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(hex(sha1(bytes('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))), '84983e441c3bd26ebaae4aa1f95129e5e54670f1');
});
test('TOTP matches the RFC 6238 vectors', () => {
  const s = '12345678901234567890';
  assert.equal(totp(s, 59e3, 8), '94287082');
  assert.equal(totp(s, 1111111109e3, 8), '07081804');
  assert.equal(totp(s, 20000000000e3, 8), '65353130');
});
test('random words beat personal details, and reuse is instant', () => {
  assert.equal(crackSeconds([{ kind: 'reused', text: 'x' }]), 0);
  assert.equal(passStrength(crackSeconds(w('a', 'b', 'c', 'd'))), 3);
  assert.equal(passStrength(crackSeconds(w('a', 'b', 'c'))), 1);
  assert.equal(passStrength(crackSeconds([{ kind: 'personal', text: 'Bella' }, { kind: 'personal', text: '2008' }, { kind: 'symbol', text: '!' }])), 0);
  assert.ok(crackSeconds(w('a', 'a', 'a', 'a')) < crackSeconds(w('a', 'b')));
  assert.equal(humanTime(90), '2 minutes');
});
test('device check', () => {
  const d = startDevice(); assert.equal(deviceFails(d).length, 8);
  for (const c of CHECKS) d[c.id] = c.good;
  assert.equal(deviceScore(d), 100); assert.equal(deviceScore(d, 2), 95);
});
const good = { encrypt: true, findmy: true, backup: true };
test('a prepared laptop can be fully saved', () => assert.equal(runIncident(['lock', 'signout', 'report'], good).score, 100));
test('without encryption it needs a wipe in time', () => {
  const d = { ...good, encrypt: false };
  assert.equal(runIncident(['lock', 'signout', 'report'], d).files, false);
  assert.equal(runIncident(['lock', 'signout', 'wipe', 'report'], d).score, 100);
});
test('without Find My Device, lock and wipe do nothing', () => {
  const r = runIncident(['lock', 'wipe', 'signout', 'report'], { findmy: false });
  assert.equal(r.at.lock, undefined); assert.equal(r.time, 6); assert.equal(r.account, true); assert.equal(r.files, false);
});
test('searching the library first loses the account', () => assert.equal(runIncident(['search', 'signout'], good).account, false));
test('encryption does not help if the laptop is opened while signed in', () => {
  assert.equal(runIncident(['signout', 'report', 'lock'], good).files, false);
  assert.equal(runIncident(['signout', 'wipe', 'report'], good).score, 100);
});
